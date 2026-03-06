// import { NextRequest, NextResponse } from "next/server";

// // Handler for GET /api/tenants/[tenantId]/provider-status
// export async function GET(req: NextRequest, { params }: { params: { tenantId: string } }) {
//   const { tenantId } = params;
//   const { currency = "all" } = req.query;

//   try {
//     // Sample provider data (replace with actual service)
//     const providers = [
//       {
//         provider_id: "pragmatic_play",
//         provider_name: "Pragmatic Play",
//         category: "casino",
//         is_enabled: true,
//         pt_percentage: 85.0,
//         supported_currencies: ["USD", "EUR", "GBP", "CAD"]
//       },
//       {
//         provider_id: "evolution",
//         provider_name: "Evolution Gaming",
//         category: "casino",
//         is_enabled: false,
//         pt_percentage: 88.0,
//         supported_currencies: ["USD", "EUR", "GBP"]
//       }
//     ];

//     // Sample PT template data (replace with actual service)
//     const appliedTemplate = {
//       id: "template-a",
//       name: "Template A - Standard Rates"
//     };

//     // Send GET response
//     return NextResponse.json({
//       tenant_id: tenantId,
//       currency,
//       applied_template: appliedTemplate,
//       providers,
//       timestamp: Date.now(),
//       request_id: req.headers.get("x-request-id") || "N/A"
//     });
//   } catch (error) {
//     return NextResponse.json({ error: "Failed to fetch provider status" }, { status: 500 });
//   }
// }

// // Handler for PUT /api/tenants/[tenantId]/provider-status
// export async function PUT(req: NextRequest, { params }: { params: { tenantId: string } }) {
//   const { tenantId } = params;
//   const { provider_updates } = await req.json(); // Assumes the request body contains the provider updates

//   try {
//     // Sample provider updates (replace with actual service logic)
//     const changes = provider_updates.map(update => ({
//       provider_id: update.provider_id,
//       provider_name: update.provider_id,  // Placeholder for actual provider name
//       previous_status: !update.is_enabled,
//       new_status: update.is_enabled
//     }));

//     // Send PUT response
//     return NextResponse.json({
//       success: true,
//       message: "Provider status updated successfully",
//       tenant_id: tenantId,
//       changes_applied: changes,
//       updated_at: Date.now(),
//       updated_by: "admin-123", // Example, can be dynamic
//       timestamp: Date.now(),
//       request_id: req.headers.get("x-request-id") || "N/A"
//     });
//   } catch (error) {
//     return NextResponse.json({ error: "Failed to update provider status" }, { status: 500 });
//   }
// }

// // Handler for unsupported HTTP methods
// export async function OPTIONS(req: NextRequest) {
//   return NextResponse.json({ error: "Method Not Allowed" }, { status: 405 });
// }
