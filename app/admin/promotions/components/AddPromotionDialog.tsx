"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import api from "@/lib/api"
import { format } from "date-fns"
import { CalendarIcon, Loader2, Percent, Plus } from "lucide-react"
import { useState } from "react"
import { DayPicker } from "react-day-picker"
import toast from "react-hot-toast"
import { cn } from "@/lib/utils"

interface AddPromotionDialogProps {
    onPromotionAdded: () => void
}

export function AddPromotionDialog({
    onPromotionAdded,
}: AddPromotionDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const [form, setForm] = useState({
        description: "",
        discount: "",
        startDate: null as Date | null,
        endDate: null as Date | null,
    })

    const handleChange = (
        key: keyof typeof form,
        value: string | Date | null
    ) => {
        setForm((prev) => ({ ...prev, [key]: value }))
    }

    const handleSubmit = async () => {
        if (
            !form.description.trim() ||
            !form.discount ||
            !form.startDate ||
            !form.endDate
        ) {
            toast.error("Vui lòng điền đầy đủ thông tin")
            return
        }

        try {
            setLoading(true)
            const res = await api.post("/api/promotions", {
                description: form.description,
                discount: Number(form.discount),
                startDate: form.startDate,
                endDate: form.endDate,
            })

            if (res.data?.success) {
                toast.success("Tạo khuyến mãi thành công")
                setOpen(false)
                onPromotionAdded()
                setForm({
                    description: "",
                    discount: "",
                    startDate: null,
                    endDate: null,
                })
            } else {
                toast.error("Không thể tạo khuyến mãi")
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            toast.error(error?.response?.data?.error || "Lỗi không xác định")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="default" className="space-x-2">
                    <Plus className="h-4 w-4" />
                    <span>Thêm Khuyến mãi</span>
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Thêm khuyến mãi
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <div>
                        <Label>Mô tả khuyến mãi</Label>
                        <Input
                            placeholder="Nhập mô tả"
                            value={form.description}
                            onChange={(e) => handleChange("description", e.target.value)}
                        />
                    </div>

                    <div>
                        <Label>Phần trăm giảm (%)</Label>
                        <div className="relative">
                            <Input
                                type="number"
                                placeholder="VD: 10"
                                value={form.discount}
                                onChange={(e) => handleChange("discount", e.target.value)}
                            />
                            <Percent className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Start Date Picker */}
                        <div>
                            <Label>Ngày bắt đầu</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !form.startDate && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {form.startDate
                                            ? format(form.startDate, "dd/MM/yyyy")
                                            : "Chọn ngày"}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <DayPicker
                                        mode="single"
                                        selected={form.startDate ?? undefined}
                                        onSelect={(date) => handleChange("startDate", date ?? null)}
                                        fromYear={new Date().getFullYear()}
                                        toYear={new Date().getFullYear() + 1}
                                        className="p-3"
                                        classNames={{
                                            table: "w-full border-spacing-2 border-separate", // tạo khoảng cách giữa các ngày
                                            day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100 rounded hover:bg-accent hover:text-accent-foreground",
                                        }}
                                    />

                                </PopoverContent>
                            </Popover>
                        </div>

                        {/* End Date Picker */}
                        <div>
                            <Label>Ngày kết thúc</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !form.endDate && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {form.endDate
                                            ? format(form.endDate, "dd/MM/yyyy")
                                            : "Chọn ngày"}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <DayPicker
                                        mode="single"
                                        selected={form.endDate ?? undefined}
                                        onSelect={(date) => handleChange("endDate", date ?? null)}
                                        disabled={
                                            form.startDate
                                                ? { before: form.startDate }
                                                : undefined
                                        }
                                        fromYear={new Date().getFullYear()}
                                        toYear={new Date().getFullYear() + 1}
                                        className="p-3"
                                        classNames={{
                                            table: "w-full border-spacing-2 border-separate", // tạo khoảng cách giữa các ngày
                                            day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100 rounded hover:bg-accent hover:text-accent-foreground",
                                        }}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button disabled={loading} onClick={handleSubmit}>
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            ) : (
                                <Plus className="w-4 h-4 mr-2" />
                            )}
                            {loading ? "Đang tạo..." : "Tạo khuyến mãi"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
