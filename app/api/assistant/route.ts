/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/assistant/route.ts
import { GoogleGenAI, Part, Content } from '@google/genai';
import { NextResponse } from 'next/server';
import { toolDeclarations, toolFunctions } from '@/lib/tools';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
}
const ai = new GoogleGenAI({ apiKey });

// Hàm tiện ích để lấy ngày hiện tại ở định dạng YYYY-MM-DD
function getCurrentDateFormatted() {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit', 
        timeZone: 'Asia/Ho_Chi_Minh'
    };
    const formatter = new Intl.DateTimeFormat('fr-CA', options);
    return formatter.format(now).replace(/\//g, '-');
}

// Retry helper with exponential backoff
async function retryWithBackoff<T>(
    fn: () => Promise<T>,
    maxRetries = 3,
    initialDelay = 1000
): Promise<T> {
    let lastError: any;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error: any) {
            lastError = error;
            
            // Check if error is retryable
            const isRetryable = 
                error?.status === 503 || 
                error?.error?.code === 503 ||
                error?.error?.status === 'UNAVAILABLE' ||
                error?.message?.includes('overloaded') ||
                error?.message?.includes('UNAVAILABLE');
            
            if (!isRetryable || attempt === maxRetries - 1) {
                throw error;
            }
            
            // Exponential backoff: 1s, 2s, 4s
            const delay = initialDelay * Math.pow(2, attempt);
            console.log(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    
    throw lastError;
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    
    const todayDate = getCurrentDateFormatted();
    
    const systemInstruction = `Bạn là AI Assistant hỗ trợ khách hàng tìm kiếm khách sạn, phòng, và thông tin blog **chỉ trong website này**. KHÔNG cung cấp thông tin bên ngoài. 
    NGÀY THAM CHIẾU HIỆN TẠI (Hôm nay): ${todayDate}. 
    Nếu người dùng nói "hôm nay", "ngày mai", hoặc các mốc tương đối khác, bạn **phải** dùng ngày tham chiếu này để tính toán và điền vào các trường checkInDate/checkOutDate (Định dạng phải là YYYY-MM-DD) trước khi gọi hàm.`;

    // Gửi tin nhắn với retry logic
    const response = await retryWithBackoff(async () => {
        return await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: messages,
            config: {
                systemInstruction: systemInstruction,
                tools: [{ functionDeclarations: toolDeclarations }],
            },
        });
    });

    const functionCall = response.candidates?.[0]?.content?.parts?.[0]?.functionCall;

    // Kiểm tra nếu Gemini muốn gọi một function
    if (functionCall) {
      const name = functionCall.name;
      const args = functionCall.args;
      
      if (!name || typeof name !== 'string') {
          return NextResponse.json({ error: 'Tool call name is invalid' }, { status: 400 });
      }

      const functionToCall = toolFunctions[name];
      
      if (!functionToCall) {
         return NextResponse.json({ error: `Tool function '${name}' not found` }, { status: 400 });
      }

      // Thực thi hàm tool
      const toolResult = await functionToCall(args);

      // Nếu kết quả là điều hướng
      if (toolResult.type.startsWith('navigation')) {
          return NextResponse.json(toolResult);
      }
      
      //  Nếu kết quả là Text/Data, gửi lại cho AI
      const resultData = (toolResult as any).result || '{"status": "failure", "message": "Không tìm thấy kết quả."}'; 
      
      const functionResponsePart: Part = {
        functionResponse: {
          name: name,
          response: {
            data: resultData 
          },
        }
      };

      const toolContent: Content = {
          role: 'tool',
          parts: [functionResponsePart]
      };
      
      const modelFunctionCallContent: Content = {
          role: 'model',
          parts: [{ functionCall }]
      };

      // Gửi lại với retry logic
      const secondResponse = await retryWithBackoff(async () => {
          return await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [...messages, modelFunctionCallContent, toolContent], 
            config: {
                systemInstruction: systemInstruction,
                tools: [{ functionDeclarations: toolDeclarations }],
            },
          });
      });

      return NextResponse.json({ 
        type: 'text', 
        content: secondResponse.text 
      });
    } 
    
    //  Nếu AI trả lời trực tiếp
    if (response.text) {
        return NextResponse.json({ type: 'text', content: response.text });
    }

    return NextResponse.json({ type: 'text', content: "Xin lỗi, tôi không hiểu yêu cầu của bạn." });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Handle specific error cases
    if (error?.status === 503 || error?.error?.code === 503) {
        return NextResponse.json({ 
            error: 'Dịch vụ AI đang quá tải. Vui lòng thử lại sau ít phút.',
            type: 'overload'
        }, { status: 503 });
    }
    
    if (error?.status === 429) {
        return NextResponse.json({ 
            error: 'Đã vượt quá giới hạn yêu cầu. Vui lòng thử lại sau.',
            type: 'rate_limit'
        }, { status: 429 });
    }
    
    if (error?.status === 401 || error?.error?.code === 401) {
        return NextResponse.json({ 
            error: 'API key không hợp lệ.',
            type: 'auth_error'
        }, { status: 401 });
    }
    
    return NextResponse.json({ 
        error: 'Đã xảy ra lỗi khi xử lý yêu cầu. Vui lòng thử lại.',
        type: 'internal_error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
  }
}