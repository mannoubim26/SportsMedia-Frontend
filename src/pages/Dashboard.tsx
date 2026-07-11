import { PageHeader, PageHeaderHeading } from "@/components/page-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Dashboard() {
    return (
        <>
            <PageHeader>
                <PageHeaderHeading>Dashboard</PageHeaderHeading>
            </PageHeader>
            <Card>
                <CardHeader>
                    <CardTitle>SportsMedia</CardTitle>
                    <CardDescription>Sports social platform built with React, Vite, and shadcn/ui.</CardDescription>
                </CardHeader>
            </Card>
        </>
    )
}
