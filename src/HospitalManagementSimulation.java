import org.cloudbus.cloudsim.*;
import org.cloudbus.cloudsim.core.CloudSim;
import org.cloudbus.cloudsim.provisioners.BwProvisionerSimple;
import org.cloudbus.cloudsim.provisioners.PeProvisionerSimple;
import org.cloudbus.cloudsim.provisioners.RamProvisionerSimple;

import java.text.DecimalFormat;
import java.util.*;

public class HospitalManagementSimulation {

    private static List<Cloudlet> hospitalTaskList;
    private static List<Vm> hospitalVmList;

    public static void main(String[] args) {

        System.out.println("========== HOSPITAL PRIVATE CLOUD SIMULATION ==========");

        try {

            // STEP 1: Initialize CloudSim
            int numUser = 1;
            Calendar calendar = Calendar.getInstance();
            boolean traceFlag = false;

            CloudSim.init(numUser, calendar, traceFlag);

            // STEP 2: Create Datacenter
            Datacenter hospitalDatacenter =
                    createHospitalDatacenter("Hospital_Private_Cloud");

            // STEP 3: Create Broker
            DatacenterBroker broker = createBroker();

            int brokerId = broker.getId();

            // STEP 4: Create Virtual Machines
            hospitalVmList = new ArrayList<>();

            long imageSize = 10000;
            int ram = 1024;
            long bw = 1000;
            int pesNumber = 1;
            String vmm = "Xen";

            // VM 0 - Patient Registration
            Vm registrationVm = new Vm(
                    0,
                    brokerId,
                    300,
                    pesNumber,
                    ram,
                    bw,
                    imageSize,
                    vmm,
                    new CloudletSchedulerTimeShared()
            );

            // VM 1 - Appointment System
            Vm appointmentVm = new Vm(
                    1,
                    brokerId,
                    350,
                    pesNumber,
                    ram,
                    bw,
                    imageSize,
                    vmm,
                    new CloudletSchedulerTimeShared()
            );

            // VM 2 - Laboratory System
            Vm laboratoryVm = new Vm(
                    2,
                    brokerId,
                    500,
                    pesNumber,
                    ram,
                    bw,
                    imageSize,
                    vmm,
                    new CloudletSchedulerTimeShared()
            );

            // VM 3 - Pharmacy & Billing
            Vm billingVm = new Vm(
                    3,
                    brokerId,
                    400,
                    pesNumber,
                    ram,
                    bw,
                    imageSize,
                    vmm,
                    new CloudletSchedulerTimeShared()
            );

            // VM 4 - Database & Backup
            Vm databaseVm = new Vm(
                    4,
                    brokerId,
                    600,
                    pesNumber,
                    ram,
                    bw,
                    imageSize,
                    vmm,
                    new CloudletSchedulerTimeShared()
            );

            hospitalVmList.add(registrationVm);
            hospitalVmList.add(appointmentVm);
            hospitalVmList.add(laboratoryVm);
            hospitalVmList.add(billingVm);
            hospitalVmList.add(databaseVm);

            broker.submitVmList(hospitalVmList);

            // STEP 5: Create Hospital Tasks (Cloudlets)
            hospitalTaskList = new ArrayList<>();

            long fileSize = 300;
            long outputSize = 300;

            UtilizationModel utilizationModel =
                    new UtilizationModelFull();

            // Task 0 - Patient Registration
            Cloudlet patientRegistration = new Cloudlet(
                    0,
                    30000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 1 - Appointment Scheduling
            Cloudlet appointmentScheduling = new Cloudlet(
                    1,
                    40000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 2 - Laboratory Blood Test
            Cloudlet laboratoryTest = new Cloudlet(
                    2,
                    70000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 3 - Pharmacy Billing
            Cloudlet pharmacyBilling = new Cloudlet(
                    3,
                    50000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 4 - Medical Record Update
            Cloudlet medicalRecordUpdate = new Cloudlet(
                    4,
                    60000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 5 - Emergency Patient Processing
            Cloudlet emergencyProcessing = new Cloudlet(
                    5,
                    80000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 6 - Database Backup
            Cloudlet databaseBackup = new Cloudlet(
                    6,
                    90000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 7 - Laboratory Report Generation
            Cloudlet labReportGeneration = new Cloudlet(
                    7,
                    45000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 8 - Insurance Verification
            Cloudlet insuranceVerification = new Cloudlet(
                    8,
                    35000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Task 9 - Patient Discharge Processing
            Cloudlet patientDischarge = new Cloudlet(
                    9,
                    30000,
                    pesNumber,
                    fileSize,
                    outputSize,
                    utilizationModel,
                    utilizationModel,
                    utilizationModel
            );

            // Assign Broker/User ID
            for (Cloudlet cloudlet : Arrays.asList(
                    patientRegistration,
                    appointmentScheduling,
                    laboratoryTest,
                    pharmacyBilling,
                    medicalRecordUpdate,
                    emergencyProcessing,
                    databaseBackup,
                    labReportGeneration,
                    insuranceVerification,
                    patientDischarge
            )) {

                cloudlet.setUserId(brokerId);

                hospitalTaskList.add(cloudlet);
            }

            broker.submitCloudletList(hospitalTaskList);

            // STEP 6: Bind Tasks to VMs

            broker.bindCloudletToVm(0, 0); // Registration
            broker.bindCloudletToVm(1, 1); // Appointment
            broker.bindCloudletToVm(2, 2); // Lab
            broker.bindCloudletToVm(3, 3); // Billing
            broker.bindCloudletToVm(4, 4); // Database
            broker.bindCloudletToVm(5, 2); // Emergency
            broker.bindCloudletToVm(6, 4); // Backup
            broker.bindCloudletToVm(7, 2); // Lab report
            broker.bindCloudletToVm(8, 3); // Insurance
            broker.bindCloudletToVm(9, 0); // Discharge

            // STEP 7: Start Simulation
            CloudSim.startSimulation();

            CloudSim.stopSimulation();

            // STEP 8: Get Results
            List<Cloudlet> resultList =
                    broker.getCloudletReceivedList();

            // STEP 9: Print Results
            printResults(resultList);

        } catch (Exception e) {

            System.out.println("Simulation terminated due to an error.");
            e.printStackTrace();
        }
    }

    // CREATE DATACENTER
    private static Datacenter createHospitalDatacenter(String name) {

        List<Host> hostList = new ArrayList<>();

        // HOST 1
        List<Pe> peList1 = new ArrayList<>();

        peList1.add(new Pe(0,
                new PeProvisionerSimple(1000)));

        peList1.add(new Pe(1,
                new PeProvisionerSimple(1000)));

        Host host1 = new Host(
                0,
                new RamProvisionerSimple(8192),
                new BwProvisionerSimple(10000),
                1000000,
                peList1,
                new VmSchedulerTimeShared(peList1)
        );

        // HOST 2
        List<Pe> peList2 = new ArrayList<>();

        peList2.add(new Pe(0,
                new PeProvisionerSimple(1200)));

        peList2.add(new Pe(1,
                new PeProvisionerSimple(1200)));

        Host host2 = new Host(
                1,
                new RamProvisionerSimple(8192),
                new BwProvisionerSimple(10000),
                1000000,
                peList2,
                new VmSchedulerTimeShared(peList2)
        );

        hostList.add(host1);
        hostList.add(host2);

        DatacenterCharacteristics characteristics =
                new DatacenterCharacteristics(
                        "x86",
                        "Linux",
                        "Xen",
                        hostList,
                        10.0,
                        3.0,
                        0.05,
                        0.001,
                        0.0
                );

        Datacenter datacenter = null;

        try {

            datacenter = new Datacenter(
                    name,
                    characteristics,
                    new VmAllocationPolicySimple(hostList),
                    new LinkedList<Storage>(),
                    0
            );

        } catch (Exception e) {
            e.printStackTrace();
        }

        return datacenter;
    }

    // CREATE BROKER
    private static DatacenterBroker createBroker() {

        DatacenterBroker broker = null;

        try {

            broker = new DatacenterBroker(
                    "Hospital_Cloud_Broker"
            );

        } catch (Exception e) {
            e.printStackTrace();
        }

        return broker;
    }

    // PRINT RESULTS
    private static void printResults(List<Cloudlet> list) {

        Collections.sort(list, new Comparator<Cloudlet>() {

            @Override
            public int compare(Cloudlet c1, Cloudlet c2) {

                return Integer.compare(
                        c1.getCloudletId(),
                        c2.getCloudletId()
                );
            }
        });

        String indent = "    ";

        System.out.println(
                "\n========== HOSPITAL CLOUD REPORT =========="
        );

        System.out.println(
                "Task ID" + indent +
                "Status" + indent +
                "VM ID" + indent +
                "Execution Time" + indent +
                "Finish Time"
        );

        DecimalFormat dft =
                new DecimalFormat("###.##");

        for (Cloudlet cloudlet : list) {

            System.out.print(
                    indent +
                    cloudlet.getCloudletId() +
                    indent + indent
            );

            if (cloudlet.getCloudletStatus()
                    == Cloudlet.SUCCESS) {

                System.out.println(
                        "SUCCESS" + indent +
                        cloudlet.getVmId() +
                        indent + indent +
                        dft.format(
                                cloudlet.getActualCPUTime()
                        ) +
                        indent + indent +
                        dft.format(
                                cloudlet.getFinishTime()
                        )
                );
            }
        }
    }
}