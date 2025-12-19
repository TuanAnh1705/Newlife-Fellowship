"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import api from "@/lib/api"
import { Building2, Edit, Loader2, Plus, Search, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import AddPolicyDialog from "./components/addPolicyDialog"
import EditPolicyDialog from "./components/editPolicyDialog"

interface HotelPolicies {
    id: number
    policyDescription: string
    hotel: {
        id: number
        name: string
    }
}

const HotelPoliciesPage = () => {
    const [policies, setPolicies] = useState<HotelPolicies[] | null>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [selectedPolicy, setSelectedPolicy] = useState<HotelPolicies | null>(null)
    const [addDialogOpen, setAddDialogOpen] = useState(false)
    const [editDialogOpen, setEditDialogOpen] = useState(false)

    const fetchHotelPolicies = async () => {
        try {
            setLoading(true)
            const res = await api.get(`/api/hotel-policies`)
            setPolicies(res.data)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error("Failed to fetch policies", error)
            const errorMessage = error.response?.data?.error || "Failed to load policies"
            toast.error(errorMessage)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchHotelPolicies()
    }, [])

    const filteredPolicies = policies?.filter(
        (policy) =>
            policy.policyDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
            policy.hotel.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const handleDelete = async (id: number) => {
        console.log(id);

        if (!confirm("Bạn có chắc chắn muốn xoá chính sách này?")) return

        try {
            const res = await api.delete(`/api/hotel-policies/${id}`)
            if (res.data) {
                toast.success("Xoá Chính Sách Thành Công")
                fetchHotelPolicies()
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {

            toast.error(error)
        }
    }


    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
                <div className="mx-auto max-w-7xl">
                    <div className="flex items-center justify-center min-h-[400px]">
                        <div className="flex flex-col items-center space-y-4">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="text-slate-600">Loading Policies...</p>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="p-6 space-y-6">
            <Card>
                <CardHeader>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                        <div className="flex items-center space-x-4">
                            <Building2 className="h-6 w-6 text-primary" />
                            <h1 className="text-xl font-bold text-slate-800">Chính Sách Khách Sạn</h1>
                        </div>
                        <div className="relative w-full">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Tìm theo chính sách hoặc khách sạn"
                                className="pl-9 shadow-sm border border-slate-300"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex justify-end">
                            <Button onClick={() => setAddDialogOpen(true)} className="bg-primary text-white">
                                <Plus className="h-4 w-4 mr-2" />
                                Thêm Chính Sách
                            </Button>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPolicies?.map((policy) => (
                    <Card key={policy.id} className="bg-white border shadow-md hover:shadow-lg transition-shadow">
                        <CardContent className="p-4 space-y-4">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <h2 className="font-semibold text-slate-900 text-base">{policy.hotel.name}</h2>
                                    <p className="text-slate-600 text-sm leading-relaxed max-h-32 overflow-y-auto">
                                        {policy.policyDescription}
                                    </p>
                                </div>
                                <Badge variant="secondary">#{policy.id}</Badge>
                            </div>

                            <div className="flex justify-between items-center pt-2">
                                <Button
                                    size="sm"
                                    className="bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs px-3"
                                    onClick={() => {
                                        setSelectedPolicy(policy)
                                        setEditDialogOpen(true)
                                    }}
                                >
                                    <Edit className="h-4 w-4 mr-1" />
                                    Sửa
                                </Button>
                                <Button
                                    size="sm"
                                    className="bg-red-50 text-red-600 hover:bg-red-100 text-xs px-3"
                                    onClick={() => handleDelete(policy.id)}
                                >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Xoá
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <AddPolicyDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} onCreated={fetchHotelPolicies} />
            {selectedPolicy && (
                <EditPolicyDialog
                    policy={selectedPolicy}
                    open={editDialogOpen}
                    onOpenChange={setEditDialogOpen}
                    onUpdated={fetchHotelPolicies}
                />
            )}
        </div>
    )
}

export default HotelPoliciesPage
