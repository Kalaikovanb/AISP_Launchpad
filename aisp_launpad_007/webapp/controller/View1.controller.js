sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/BusyIndicator",
    "sap/ui/core/HTML",
    "sap/m/VBox",
    "sap/m/HBox",
    "sap/m/Text",
    "sap/m/Image",
    "sap/m/Button",
    "sap/ui/core/Fragment",
  ],
  (
    Controller,
    JSONModel,
    MessageToast,
    BusyIndicator,
    HTML,
    VBox,
    HBox,
    Text,
    Image,
    Button,
    Fragment
  ) => {
    "use strict";

    return Controller.extend("aisplaunpad007.controller.View1", {
      onInit: function () {
        //__________CHATBOT MODEL_______________//
        // let chatModel = new JSONModel({
        //   messages: [
        //     {
        //       text: "Hello! I’m your Contract Assistant. How can i help you today?",
        //       isUserMessage: false,
        //     }, // Bot
        //   ],
        // });
        this.messages = [
          {
            message: "Hello, how can I help you today?",
            side: "left",
            icon: "../Images/copilot.png",
          },
          {
            message: "I need some information about the product.",
            side: "right",
            icon: "../Images/right.png",
          },
          {
            message: "Sure, what product are you interested in?",
            side: "left",
            icon: "../Images/copilot.png",
          },
          {
            message: "The latest smartphone model.",
            side: "right",
            icon: "../Images/right.png",
          },
          {
            message:
              "Our latest model has advanced features like AI camera and long battery life.",
            side: "left",
            icon: "../Images/copilot.png",
          },
          {
            message: "Sounds good! How much does it cost?",
            side: "right",
            icon: "../Images/right.png",
          },
        ];
        var oModel = new sap.ui.model.json.JSONModel({
          pinnedChats: [
            {
              name: "Parle-G",
              message: "RFQ Reviewed....",
              lastActive: "1:20 PM",
              pinned: true,
            },
            {
              name: "Nestle",
              message: "quotation under review",
              lastActive: "1:22 PM",
              pinned: true,
            },
            {
              name: "Britannia",
              message: "let me know the status of...",
              lastActive: "1:23 PM",
              pinned: true,
            },
            {
              name: "Royal Enfield",
              message: "negotiations is in...",
              lastActive: "1:29 PM",
              pinned: false,
            },
          ],
          recentChats: [
            {
              name: "Patanjali",
              message: "absolutely right",
              lastActive: "1:30 PM",
              pinned: false,
            },
            {
              name: "Haldiram's",
              message: "RFQs",
              lastActive: "1:32 PM",
              pinned: false,
            },
            {
              name: "Tata Tea",
              message: "profile settings...",
              lastActive: "1:34 PM",
              pinned: false,
            },
            {
              name: "Sunfeast",
              message: "here is the detailed require...",
              lastActive: "1:36 PM",
              pinned: false,
            },
            {
              name: "Amul",
              message: "technical documentation included",
              lastActive: "1:38 PM",
              pinned: false,
            },
            {
              name: "MTR",
              message: "request clarification",
              lastActive: "1:40 PM",
              pinned: false,
            },
          ],
        });
        this.getView().setModel(oModel, "suppName");
        this.testChat();
        let globalModel = this.getOwnerComponent().getModel("GlobalModel");
        // this.getView().setModel(chatModel, "chat");

        const oAppListModel =
          this.getOwnerComponent().getModel("lPadData");
        this.getView().setModel(oAppListModel, "applicationList");

        const aData = oAppListModel.getData();
        const oSideNav = this.byId("sideNavigation");
        aData.forEach((app) => {
          if (app.APP_TYPE === "GRP") {
            const oGroupItem = new sap.tnt.NavigationListItem({
              text: app.APP_TEXT,
              icon: app.APP_ICON,
              expanded: true,
            });

            app.TO_SUBAPPINFO.forEach((sub) => {
              const oChild = new sap.tnt.NavigationListItem({
                text: sub.S_APP_TEXT,
                icon: sub.S_APP_ICON,
                key: sub.APP_ID,
              });

              // Add a class via customData (DOM-visible)
              oChild.addCustomData(
                new sap.ui.core.CustomData({
                  key: "class",
                  value: "subAppItem",
                  writeToDom: true,
                })
              );

              oGroupItem.addItem(oChild);
            });

            oSideNav.addItem(oGroupItem);
          } else if (app.APP_TYPE === "APP") {
            const sub = app.TO_SUBAPPINFO[0];
            const oFlatItem = new sap.tnt.NavigationListItem({
              text: sub.S_APP_TEXT,
              icon: sub.S_APP_ICON,
              key: sub.APP_ID,
            });
            oSideNav.addItem(oFlatItem);
          }
        });

        if (aData && aData.length > 0 && aData[0].TO_SUBAPPINFO.length > 0) {
          const firstApp = aData[0].TO_SUBAPPINFO[0];
          this.createIframeContent(
            firstApp.APP_ID,
            firstApp.S_APP_TEXT,
            firstApp.S_APP_URL
          );
          globalModel.setProperty(
            "/applications/0/currentApp",
            firstApp.S_APP_TEXT
          );
          globalModel.setProperty(
            "/applications/0/currentURL",
            firstApp.S_APP_URL
          );
        }

        this.oMyAvatar = this.getView().byId("profileAvatar");
        this._oPopover = Fragment.load({
          id: this.getView().getId(),
          name: "aisplaunpad007.fragments.popover",
          controller: this
        }).then(function (oPopover) {
          this.getView().addDependent(oPopover);
          this._oPopover = oPopover;
        }.bind(this));


      },

      createIframeContent: function (sKey, sText, sUrl) {
        this.getView().setBusy(true);

        const safeId = "page_" + sKey.replace(/[^a-zA-Z0-9_]/g, "_");
        const oNavContainer = this.getView().byId("pageContainer");

        let oExistingPage = oNavContainer
          .getPages()
          .find((page) => page.getId().includes(safeId));

        if (!oExistingPage) {
          const oHtml = new sap.ui.core.HTML({
            content: `<iframe id="${safeId}_iframe" src="${sUrl}" width="100%" height="100%" frameborder="0" allowFullScreen="true"
                                allow-forms allow-same-origin allow-scripts allow-popups, allow-modals, allow-orientation-lock, allow-pointer-lock, allow-presentation, allow-popups-to-escape-sandbox, allow-top-navigation
                                style="min-height: 600px;"></iframe>`,
            afterRendering: () => {
              this.getView().setBusy(false);
              // const iframe = document.getElementById(`${safeId}_iframe`);
              // if (iframe) {
              //     //iframe
              //     const iframe = document.getElementById(`${safeId}_iframe`);
              //     if (iframe) {
              //         iframe.onload = () => {
              //             this.getView().setBusy(false);

              //             // Access iframe's window since same origin
              //             const iframeWin = iframe.contentWindow;

              //             // Patch XHR inside iframe
              //             (function (open, send) {
              //                 iframeWin.XMLHttpRequest.prototype.open = function (method, url) {
              //                     this._url = url;
              //                     return open.apply(this, arguments);
              //                 };

              //                 iframeWin.XMLHttpRequest.prototype.send = function (body) {
              //                     if (this._url && this._url.includes("$batch")) {
              //                         console.log("📦 Iframe batch call:", this._url);

              //                         this.addEventListener("load", function () {
              //                             console.log("✅ Iframe batch response:", this.responseText);
              //                         });
              //                     }
              //                     return send.apply(this, arguments);
              //                 };
              //             })(iframeWin.XMLHttpRequest.prototype.open, iframeWin.XMLHttpRequest.prototype.send);
              //         };
              //     }

              // }
            },
          });

          oExistingPage = new sap.m.Page(safeId, {
            showHeader: false,
            title: sText,
            titleAlignment: sap.m.TitleAlignment.Center,
            content: [oHtml],
          });

          oNavContainer.addPage(oExistingPage);
        }

        oNavContainer.to(oExistingPage);

        // If iframe already existed, manually stop busy indicator
        if (
          oExistingPage &&
          oExistingPage.getContent()[0].getMetadata().getName() ===
          "sap.ui.core.HTML"
        ) {
          const iframe = document.getElementById(`${safeId}_iframe`);
          if (iframe) {
            this.getView().setBusy(false);
          }
        }

        MessageToast.show("Navigated to: " + sText);
      },

      onItemSelect: function (oEvent) {
        // this.getOwnerComponent().getRouter().navTo('SupplierProfile');
        const sKey = oEvent.getParameter("item").getKey();
        const aAppList = this.getView().getModel("applicationList").getData();
        const aAllApps = aAppList.flatMap((app) => app.TO_SUBAPPINFO);
        const oSelectedApp = aAllApps.find((app) => app.APP_ID === sKey);
        let globalModel = this.getOwnerComponent().getModel("GlobalModel");

        if (oSelectedApp) {
          this.createIframeContent(
            oSelectedApp.APP_ID,
            oSelectedApp.S_APP_TEXT,
            oSelectedApp.S_APP_URL
          );

          // let currentAppModel = this.getView().getModel("currentAppModel");
          globalModel.setProperty(
            "/applications/0/currentApp",
            oSelectedApp.S_APP_TEXT
          );
          globalModel.setProperty(
            "/applications/0/currentURL",
            oSelectedApp.S_APP_URL.replace("/index.html", "")
          );
          window._batchHistory = []; //reset history
        }
      },

      onNavtoHome: function () {
        var oData = this.getView().getModel("DashBoardInitial").getData()[0];
        this.createIframeContent(
          oData.key,
          oData.display_title_text,
          oData.url
        );
      },

      onSideNavButtonPress: function () {
        var oToolPage = this.byId("toolPage");
        var bSideExpanded = oToolPage.getSideExpanded();
        oToolPage.setSideExpanded(!bSideExpanded);
        this.byId("sideNavigationToggleButton").setTooltip(
          bSideExpanded ? "Expand Navigation" : "Collapse Navigation"
        );
      },

      onPageNavigationFinished: function () {
        BusyIndicator.hide();
      },

      //CHAT BOT Sanju
      openChatbot: function (oEvent) {
        this.loadFragment({
          name: "aisplaunpad007.fragments.Chatbot",
        }).then((oDialog) => {
          this._oPopOverChatbot = oDialog;
          this._oPopOverChatbot.openBy(oEvent.getSource());
        });
      },
      handleClosePopOver: function (oEvent) {
        this._oPopOverChatbot.close();
      },
      handleOnAfterPopOverClose: function (oEvent) {
        this._oPopOverChatbot.destroy();
        this._oPopOverChatbot = null;
      },
      onSendMessage: function () {
        var oView = this.getView();
        let oBusyBox = oView.byId("BusyBox");
        var oInput = oView.byId("messageInput");
        var userText = oInput.getValue();

        if (!userText) return;

        // Update chat model with user message
        var oChatModel = oView.getModel("chat");
        var aMessages = oChatModel.getProperty("/messages");
        aMessages.push({ text: userText, isUserMessage: true });
        oChatModel.setProperty("/messages", aMessages);
        oInput.setValue(""); // Clear input

        //GET RECENT BATCH REQUESTS
        let history = window._batchHistory || [];
        let oPayload = history
          .map((entry) => entry.responseBody) // take only responseBody
          .filter((body) => body !== undefined && body !== null); // remove empty ones
        console.log(oPayload);
        // Call chatbot API
        // oBusyBox.setBusy(true)
        // var that = this;
        // let apiKey = '718WUkW2rtmF_Q(E^uHCT*Mr@E0(ubRF'
        // $.ajax({
        //     url: "https://summarizer.cfapps.ap10.hana.ondemand.com/chat_with_me/",
        //     headers: {
        //         "X-Internal-API-Key": apiKey
        //     },
        //     type: "POST",
        //     contentType: "application/json",
        //     data: JSON.stringify({
        //         chat_text: `${userText}...KEEP IT UNDER 200 WORDS`,
        //         extracted_text: oModelData.docText
        //     }),
        //     success: function (response) {
        //         oBusyBox.setBusy(false)
        //         let sText;
        //         if (response.Output) {
        //             sText = response.Output
        //         } else if (response.Error) {
        //             sText = response.Error
        //         }
        //         that._addBotResponse(sText);
        //     },
        //     error: function () {
        //         oBusyBox.setBusy(false)
        //         that._addBotResponse("Sorry, I couldn't understand that.");
        //     }
        // });
      },

      _addBotResponse: function (botText) {
        var oChatModel = this.getView().getModel("chat");
        var aMessages = oChatModel.getProperty("/messages");

        let formattedText = botText
          .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
          .replace(/\n/g, "<br/>");

        aMessages.push({ text: formattedText, isUserMessage: false });
        oChatModel.setProperty("/messages", aMessages);
      },

      onCopilotPress: function () {
        this.createIframeContent('32','Chat Bot' , 'https://airdit-19092023-jb69io75.launchpad.cfapps.ap10.hana.ondemand.com/78f3613b-bf18-41fe-b76a-dd6914329401.airdit_bot.comairbotchatbot-0.0.1/index.html')
        // const oNavContainer = this.byId("pageContainer");
        // const oSplitAppPage = this.byId("splitAppPage");

        // // Store the current page if not already stored
        // if (!this._oPreviousPage) {
        //   this._oPreviousPage = oNavContainer.getCurrentPage();
        // }

        // // Navigate to SplitApp page
        // oNavContainer.to(oSplitAppPage);
        // MessageToast.show("Navigated to SplitApp");
      },

      //chatbot

      testChat: function () {
        var oChatList = this.byId("chatList");
        oChatList.destroyItems(); // Clear existing items to avoid duplicates on re-render

        // Loop through messages and create dynamic HBox containers
        this.messages.forEach(
          function (message) {
            var oMessageBox = new HBox({
              alignItems: "Center",
              wrap: "Wrap", // Allow wrapping to multiple lines if needed
            }).addStyleClass(
              message.side === "left" ? "leftMessage" : "rightMessage"
              // Background for rightMessage handled via CSS
            );

            var oMessageVBox = new VBox({
              alignItems: "Center",
            }).addStyleClass("messageBox");

            // Calculate dynamic minimum width based on message length
            var dynamicLength = message.message.length;
            var maxLength = Math.max(
              ...this.messages.map((msg) => msg.message.length)
            ); // Dynamic max length
            var minWidthEm = Math.min((dynamicLength / maxLength) * 30, 30); // Cap at 30em
            oMessageVBox.setWidth(minWidthEm + "em");

            oMessageVBox.addItem(
              new Text({
                text: message.message,
              }).addStyleClass("messageText")
            );

            if (message.side === "left") {
              // For left: Icon first, then margin, then message
              oMessageBox.addItem(
                new Image({
                  src: message.icon,
                  width: "30px",
                  height: "30px",
                }).addStyleClass("messageIcon")
              );
              oMessageBox.addItem(
                new HBox({
                  width: "10px", // Basic margin
                })
              );
              oMessageBox.addItem(oMessageVBox);
            } else {
              // For right: Message first, then margin, then icon
              oMessageBox.addItem(oMessageVBox);
              oMessageBox.addItem(
                new HBox({
                  width: "10px", // Basic margin
                })
              );
              oMessageBox.addItem(
                new Image({
                  src: message.icon,
                  width: "30px",
                  height: "30px",
                }).addStyleClass("messageIcon")
              );
            }

            // Add the HBox to the chat list
            oChatList.addItem(oMessageBox);
          }.bind(this)
        ); // Bind 'this' to access the messages array
      },

      onSendMessage: function (oEvent) {
        // Example function to handle sending a new message (triggered by a button or input)
        var newMessageText =
          "New message from bot at " + new Date().toLocaleTimeString(); // Example dynamic text
        var newMessage = {
          message: newMessageText,
          side: "left", // New messages go to left (bot)
          icon: "../Images/copilot.png",
        };

        // Add the new message to the array
        this.messages.push(newMessage);

        // Re-run testChat to update the UI with the new message
        this.testChat();
      },

      onInputChange: function (oEvent) {
        // Get the input control
        var oInput = oEvent.getSource();
        // Get the current value of the input
        var sValue = oInput.getValue();
        // Get the send button by ID
        var oSendButton = this.byId("sendButton");

        // Toggle visibility based on whether the input has text
        oSendButton.setVisible(!!sValue.trim());
      },
      onPressLogout: function () {

        window.location.replace("/postlogout");
      },
      onPress: function (oEvent) {
        var oEventSource = oEvent.getSource(),
          bActive = this.oMyAvatar.getActive();

        this.oMyAvatar.setActive(!bActive);


        // Open or close the popover
        if (bActive) {
          this._oPopover.close();
        } else {
          this._oPopover.openBy(oEventSource);
        }
      },
    });
  }
);
