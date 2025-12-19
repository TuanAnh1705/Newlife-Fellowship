/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import AddServiceDialog from "./AddServiceDialog"
import EditServiceDialog from "./EditServiceDialog"
import DeleteServiceDialog from "./DeleteServiceDialog"
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"

const getIconComponent = (iconName?: string) => {
    if (!iconName) return LucideIcons.HelpCircle
    return (LucideIcons as any)[iconName] || LucideIcons.HelpCircle
}

export interface Service {
    id: number
    serviceName: string
    price: number
    icon: string
}

export default function ServiceList() {
    const [services, setServices] = useState<Service[]>([])
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")

    const fetchServices = async () => {
        try {
            setLoading(true)
            const res = await fetch("/api/services")
            if (!res.ok) throw new Error("Không thể tải dịch vụ")
            const data = await res.json()
            setServices(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchServices()
    }, [])

    const filteredServices = services.filter(
        (s) =>
            s.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (s.icon?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    )

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <p className="text-gray-500">Đang tải dịch vụ...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen p-4 md:p-8 bg-white">
            {/* Header */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-sm mb-6">
                <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 pb-4">
                    <div>
                        <CardTitle className="text-2xl font-bold flex items-center gap-2">
                            <PlusCircle className="w-6 h-6 text-blue-600" />
                            Quản lý dịch vụ
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            Tổng: {services?.length || 0} dịch vụ
                        </p>
                    </div>

                    <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0">
                        <input
                            type="text"
                            placeholder="Tìm dịch vụ..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-1 border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                        <AddServiceDialog onSuccess={fetchServices}>
                            <Button>Thêm dịch vụ</Button>
                        </AddServiceDialog>
                    </div>
                </CardHeader>
            </Card>

            {/* Service Cards */}
            {filteredServices.length === 0 ? (
                <p className="text-gray-500 text-center">Không có dịch vụ nào phù hợp</p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {filteredServices.map((service) => {
                        const IconComponent = getIconComponent(service.icon) as LucideIcon
                        return (
                            <Card
                                key={service.id}
                                className="p-4 flex flex-col justify-between bg-white/90 shadow-sm hover:shadow-md transition"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-md bg-blue-100">
                                        <IconComponent className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-semibold text-slate-900">
                                            {service.serviceName}
                                        </h3>
                                        <div className="flex items-center gap-x-1 mt-1">
                                            <p className="text-sm text-green-600 font-bold">
                                                {service.price.toLocaleString()} VND
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 flex justify-end gap-2">
                                    <EditServiceDialog service={service} onServiceUpdated={fetchServices} />
                                    <DeleteServiceDialog service={service} onSuccess={fetchServices} />
                                </div>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
