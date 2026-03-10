import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { getReports } from "@/lib/actions/reports";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  FileText,
  AlertCircle,
  Clock,
  CheckCircle,
  Download,
  Printer,
  Info,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { format, isPast } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

export const dynamic = "force-dynamic";

type Report = {
  id: string;
  patientId: string;
  testName: string;
  labName: string | null;
  expectedDate: Date;
  receivedDate: Date | null;
  status: string;
  isAbnormal: boolean;
  notes: string | null;
  priority: string;
  createdAt: Date;
};

function getStatusIcon(status: string) {
  switch (status) {
    case "pending":
      return <Clock className="h-4 w-4" />;
    case "received":
      return <FileText className="h-4 w-4" />;
    case "reviewed":
      return <CheckCircle className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
}

function getStatusVariant(status: string) {
  switch (status) {
    case "pending":
      return "secondary" as const;
    case "received":
      return "default" as const;
    case "reviewed":
      return "outline" as const;
    default:
      return "secondary" as const;
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case "pending":
      return "text-orange-600 dark:text-orange-400";
    case "received":
      return "text-blue-600 dark:text-blue-400";
    case "reviewed":
      return "text-green-600 dark:text-green-400";
    default:
      return "text-gray-600 dark:text-gray-400";
  }
}

function getPatientFriendlyExplanation(testName: string): string {
  const explanations: Record<string, string> = {
    "Blood Test": "Checks various components in your blood including red and white blood cells, hemoglobin, and other important markers.",
    "X-Ray": "Uses imaging to view bones and certain organs to help diagnose conditions.",
    "MRI Scan": "Creates detailed images of organs and tissues using magnetic fields and radio waves.",
    "CT Scan": "Combines X-ray images taken from different angles to produce cross-sectional views.",
    "Urinalysis": "Examines urine to detect and assess a wide range of disorders.",
    "Blood Sugar": "Measures glucose levels in your blood to monitor diabetes or check for risk.",
    "Cholesterol": "Measures fats in your blood that affect heart health.",
    "Thyroid": "Checks thyroid hormone levels to assess thyroid gland function.",
    "Liver Function": "Evaluates how well your liver is working and checks for liver damage.",
    "Kidney Function": "Assesses how well your kidneys are filtering waste from your blood.",
  };

  for (const [key, explanation] of Object.entries(explanations)) {
    if (testName.toLowerCase().includes(key.toLowerCase())) {
      return explanation;
    }
  }

  return "This test provides important information about your health. Your doctor will discuss the results with you.";
}

function AbnormalResultInfo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-sm border border-amber-200 dark:border-amber-800">
              <Info className="h-3.5 w-3.5" />
              <span className="font-medium">Outside Normal Range</span>
            </div>
          }
        />
        <TooltipContent className="max-w-xs">
          <p className="text-sm">
            Some values in your results fall outside the normal range. This
            doesn&apos;t necessarily mean there&apos;s a serious problem. Your
            doctor will review these results with you and explain what they mean
            for your health.
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function ReportCard({ report }: { report: Report }) {
  const isOverdue = report.status === "pending" && isPast(new Date(report.expectedDate));
  const isUrgent = report.priority === "urgent";
  
  return (
    <Card className={`${isOverdue ? "border-orange-300 dark:border-orange-700" : ""} ${isUrgent ? "border-red-300 dark:border-red-700" : ""}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              {report.testName}
              {isUrgent && (
                <Badge variant="destructive" className="text-xs">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Urgent
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="text-sm">
              {report.labName || "Lab not specified"}
            </CardDescription>
          </div>
          <Badge variant={getStatusVariant(report.status)} className="gap-1">
            {getStatusIcon(report.status)}
            <span className="capitalize">{report.status}</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          {getPatientFriendlyExplanation(report.testName)}
        </div>
        
        <Separator />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium text-muted-foreground mb-1">Expected Date</div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className={isOverdue ? "text-orange-600 dark:text-orange-400 font-medium" : ""}>
                {format(new Date(report.expectedDate), "EEEE, MMMM d, yyyy")}
              </span>
            </div>
            {isOverdue && (
              <div className="text-orange-600 dark:text-orange-400 text-xs mt-1">
                Results delayed
              </div>
            )}
          </div>
          
          {report.receivedDate && (
            <div>
              <div className="font-medium text-muted-foreground mb-1">Received Date</div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>{format(new Date(report.receivedDate), "MMMM d, yyyy")}</span>
              </div>
            </div>
          )}
        </div>

        {report.isAbnormal && report.status !== "pending" && (
          <div className="pt-2">
            <AbnormalResultInfo />
          </div>
        )}

        {report.notes && (
          <div className="rounded-lg bg-muted p-3 text-sm">
            <div className="font-medium mb-1">Additional Information</div>
            <p className="text-muted-foreground">{report.notes}</p>
          </div>
        )}

        {report.status !== "pending" && (
          <div className="flex gap-2 pt-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" size="sm" className="flex-1" onClick={() => window.print()}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ReportTable({ reports }: { reports: Report[] }) {
  if (reports.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-3 opacity-50" />
          <p className="text-muted-foreground">No results in this category.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Test Name</TableHead>
              <TableHead>Lab</TableHead>
              <TableHead>Expected Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((report) => {
              const isOverdue = report.status === "pending" && isPast(new Date(report.expectedDate));
              return (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {report.testName}
                      {report.priority === "urgent" && (
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{report.labName || "-"}</TableCell>
                  <TableCell>
                    <div className={isOverdue ? "text-orange-600 dark:text-orange-400 font-medium" : ""}>
                      {format(new Date(report.expectedDate), "MMM d, yyyy")}
                      {isOverdue && (
                        <div className="text-xs">Delayed</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusVariant(report.status)} className="gap-1">
                        {getStatusIcon(report.status)}
                        <span className="capitalize">{report.status}</span>
                      </Badge>
                      {report.isAbnormal && report.status !== "pending" && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger
                              render={<Info className="h-4 w-4 text-amber-600" />}
                            />
                            <TooltipContent>
                              <p className="text-xs">Contains abnormal results</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {report.status !== "pending" && (
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => window.print()}>
                          <Printer className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default async function PatientReportsPage({
  searchParams,
}: {
  searchParams: { view?: string };
}) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== "patient") {
    redirect("/login");
  }

  const patientId = user.patientId;
  
  if (!patientId) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-yellow-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Profile Setup Required</h2>
            <p className="text-muted-foreground">
              Your account is not linked to a patient profile. Please contact
              the clinic to complete your profile setup.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allReports = await getReports();
  const reports = allReports.filter((r) => r.patientId === patientId);

  const pendingReports = reports.filter((r) => r.status === "pending");
  const receivedReports = reports.filter((r) => r.status === "received");
  const reviewedReports = reports.filter((r) => r.status === "reviewed");
  const abnormalReports = reports.filter((r) => r.isAbnormal && r.status !== "pending");
  const overdueReports = pendingReports.filter((r) => 
    isPast(new Date(r.expectedDate))
  );

  const viewMode = searchParams.view || "cards";

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <FileText className="h-8 w-8" />
          Lab Results
        </h1>
        <p className="text-muted-foreground">
          View your test results, lab reports, and expected dates for pending tests
        </p>
      </div>

      {overdueReports.length > 0 && (
        <Card className="border-orange-300 dark:border-orange-700 bg-orange-50/50 dark:bg-orange-900/10">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400 mt-0.5" />
              <div>
                <div className="font-medium text-orange-900 dark:text-orange-100">
                  Delayed Results
                </div>
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  {overdueReports.length} test result{overdueReports.length !== 1 ? "s are" : " is"} delayed.
                  We&apos;re working to get your results as soon as possible.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{reports.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{pendingReports.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Received
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{receivedReports.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Reviewed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{reviewedReports.length}</div>
          </CardContent>
        </Card>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="mx-auto h-16 w-16 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Lab Results Yet</h3>
            <p className="text-muted-foreground mb-4">
              You don&apos;t have any lab results at this time.
            </p>
            <p className="text-sm text-muted-foreground">
              Lab results will appear here once they are ordered by your doctor.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all" className="gap-2">
              All
              <Badge variant="secondary" className="rounded-full">
                {reports.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="pending" className="gap-2">
              <Clock className="h-4 w-4" />
              Pending
              {pendingReports.length > 0 && (
                <Badge variant="secondary" className="rounded-full">
                  {pendingReports.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="received" className="gap-2">
              <FileText className="h-4 w-4" />
              Received
              {receivedReports.length > 0 && (
                <Badge variant="secondary" className="rounded-full">
                  {receivedReports.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="reviewed" className="gap-2">
              <CheckCircle className="h-4 w-4" />
              Reviewed
              {reviewedReports.length > 0 && (
                <Badge variant="secondary" className="rounded-full">
                  {reviewedReports.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="abnormal" className="gap-2">
              <Info className="h-4 w-4" />
              Abnormal
              {abnormalReports.length > 0 && (
                <Badge variant="secondary" className="rounded-full">
                  {abnormalReports.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {viewMode === "cards" ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {reports
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
              </div>
            ) : (
              <ReportTable reports={reports} />
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            {viewMode === "cards" ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pendingReports
                  .sort((a, b) => new Date(a.expectedDate).getTime() - new Date(b.expectedDate).getTime())
                  .map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
              </div>
            ) : (
              <ReportTable reports={pendingReports} />
            )}
            {pendingReports.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-3" />
                  <p className="text-muted-foreground">No pending test results.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="received" className="space-y-4">
            {viewMode === "cards" ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {receivedReports
                  .sort((a, b) => {
                    const dateA = a.receivedDate ? new Date(a.receivedDate).getTime() : 0;
                    const dateB = b.receivedDate ? new Date(b.receivedDate).getTime() : 0;
                    return dateB - dateA;
                  })
                  .map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
              </div>
            ) : (
              <ReportTable reports={receivedReports} />
            )}
          </TabsContent>

          <TabsContent value="reviewed" className="space-y-4">
            {viewMode === "cards" ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {reviewedReports
                  .sort((a, b) => {
                    const dateA = a.receivedDate ? new Date(a.receivedDate).getTime() : 0;
                    const dateB = b.receivedDate ? new Date(b.receivedDate).getTime() : 0;
                    return dateB - dateA;
                  })
                  .map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
              </div>
            ) : (
              <ReportTable reports={reviewedReports} />
            )}
          </TabsContent>

          <TabsContent value="abnormal" className="space-y-4">
            {abnormalReports.length > 0 && (
              <Card className="border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-900/10">
                <CardContent className="py-4">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                    <div>
                      <div className="font-medium text-amber-900 dark:text-amber-100 mb-1">
                        About Abnormal Results
                      </div>
                      <p className="text-sm text-amber-700 dark:text-amber-300">
                        Results marked as &quot;outside normal range&quot; may require follow-up.
                        This doesn&apos;t always indicate a serious problem. Your doctor will
                        discuss these results with you and recommend any necessary next steps.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            {viewMode === "cards" ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {abnormalReports
                  .sort((a, b) => {
                    const dateA = a.receivedDate ? new Date(a.receivedDate).getTime() : 0;
                    const dateB = b.receivedDate ? new Date(b.receivedDate).getTime() : 0;
                    return dateB - dateA;
                  })
                  .map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))}
              </div>
            ) : (
              <ReportTable reports={abnormalReports} />
            )}
            {abnormalReports.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-3" />
                  <p className="text-muted-foreground">
                    All your results are within normal ranges.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
