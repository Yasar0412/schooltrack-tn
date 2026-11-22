import { createSchool, getSchools, deleteSchool } from "@/actions/schools";

export async function GET() {
  try {
    // Create a temporary test school
    const testSchool = await createSchool({
      name: "SchoolTrack Database Test",
      district: "Test District",
      town: "Test Town",
      schoolType: "Test",
      contactPerson: "Test Contact",
      phone: "9999999999",
    });

    // Read the schools from the database
    const allSchools = await getSchools();

    // Delete the temporary test school
    await deleteSchool(testSchool.id);

    return Response.json({
      success: true,
      message: "Create, Read and Delete operations are working!",
      createdSchoolId: testSchool.id,
      totalSchoolsAfterTest: allSchools.length - 1,
      testRecordDeleted: true,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        success: false,
        message: "Database CRUD test failed",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}