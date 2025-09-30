sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], (Controller, JSONModel, MessageToast) => {
    "use strict";

    return Controller.extend("aisplaunpad007.controller.SupplierProfile", {
        onInit: function () {
            // Initialize model for master list
            const oModel = new JSONModel(
                {
                    "LegalComplianceStatus": [
                        {
                            "Category": "GST Registration",
                            "Status": "Valid",
                            "Description": "Tax compliance status",
                            "Icon": "sap-icon://alert",
                            "ImageUrl": "/mnt/data/9e876f7f-ec07-4534-8305-088663c2da18.png"
                        },
                        {
                            "Category": "Master Service Agreement",
                            "Status": "Active until 2025",
                            "Description": "Contract status",
                            "Icon": "sap-icon://documents",
                            "ImageUrl": "/mnt/data/9e876f7f-ec07-4534-8305-088663c2da18.png"
                        },
                        {
                            "Category": "ISO Certification",
                            "Status": "ISO 9001:2015 Certified",
                            "Description": "Quality management",
                            "Icon": "sap-icon://alert",
                            "ImageUrl": "/mnt/data/9e876f7f-ec07-4534-8305-088663c2da18.png"
                        },
                        {
                            "Category": "Legal Issues",
                            "Status": "1 Minor Issue",
                            "Description": "Ongoing litigation",
                            "Icon": "sap-icon://documents",
                            "ImageUrl": "/mnt/data/9e876f7f-ec07-4534-8305-088663c2da18.png"
                        }
                    ],
                    "Payment": [
                        {
                            "Category": "Total Paid (24 months)",
                            "Status": "$2,400,000",
                            "Description": "Tota amount paid to supplier",
                            "Icon": "sap-icon://lead",
                            "ImageUrl": "/mnt/data/9e876f7f-ec07-4534-8305-088663c2da18.png"
                        },
                        {
                            "Category": "Average Payment Delay",
                            "Status": "8 days",
                            "Description": "Average Delay beyond payment terms",
                            "Icon": "sap-icon://pending",
                            "ImageUrl": "/mnt/data/9e876f7f-ec07-4534-8305-088663c2da18.png"
                        },
                        {
                            "Category": "Overdue Invoices",
                            "Status": "5",
                            "Description": "Currently outstanding invoices",
                            "Icon": "sap-icon://pending",
                            "ImageUrl": "/mnt/data/9e876f7f-ec07-4534-8305-088663c2da18.png"
                        },
                    ]

                }

            );
            this.getView().setModel(oModel);
            const data = {
                Products: [
                    { Product: "Product A", Volume: 920000 },
                    { Product: "Product B", Volume: 710000 },
                    { Product: "Product C", Volume: 510000 },
                    { Product: "Product D", Volume: 330000 }
                ]
            };
            this.getView().setModel(new JSONModel(data), "chart")
            debugger
        },

        onItemSelect: function (oEvent) {
            const oItem = oEvent.getParameter("listItem") || oEvent.getSource();
            const oContext = oItem.getBindingContext();
            const oData = oContext.getObject();
            this.getView().getModel().setProperty("/selectedItem", oData);
        },

        onNavBack: function () {
            // Notify View1 controller to handle navigation back
            const oNavContainer = this.getOwnerComponent().getRootControl().byId("pageContainer");
            const oView1Controller = oNavContainer.getParent().getParent().getController();
            oView1Controller.toggleToPreviousPage();
        }
    });
});