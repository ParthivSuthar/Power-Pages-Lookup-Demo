(function (webapi, $) {
    function safeAjax(ajaxOptions) {
        var deferredAjax = $.Deferred();
        shell.getTokenDeferred().done(function (token) {
            if (!ajaxOptions.headers) {
                $.extend(ajaxOptions, {
                    headers: {
                        "__RequestVerificationToken": token
                    }
                });
            } else {
                ajaxOptions.headers["__RequestVerificationToken"] = token;
            }
            $.ajax(ajaxOptions).done(function (data, textStatus, jqXHR) {
                validateLoginSession(data, textStatus, jqXHR, deferredAjax.resolve);
            }).fail(deferredAjax.reject);
        }).fail(function () {
            deferredAjax.rejectWith(this, arguments);
        });
        return deferredAjax.promise();
    }
    webapi.safeAjax = safeAjax;
})(window.webapi = window.webapi || {}, jQuery)

// console.log("Hello")
const sumbitBtn = document.getElementById("submit-btn")

document.addEventListener("DOMContentLoaded", () => {
    getRecords();
    getCustomers()
})

sumbitBtn.addEventListener("click", saveRecords)

const requestTitle = document.getElementById("title")
const description = document.getElementById("description")
const customerSelect = document.getElementById("customer")
const recordsBody = document.getElementById("records-body")
const form = document.getElementById("idea-request-form")
let customerId = null;
let allRecords = []
let allCustomerRecords = [];
let requestId = null;

function getRecords() {
    webapi.safeAjax({
        type: "GET",
        url: "/_api/cr399_servicerequestses",
        contentType: "application/json",
        success: function (res) {
            console.log(res)
            allRecords = res.value

            const html = allRecords?.map(item => (

                `
                    <tr>
                        <td>${item.cr399_requesttitle}</td>
                        <td>${item.cr399_description}</td>
                        <td>${item["_cr399_customer_value@OData.Community.Display.V1.FormattedValue"]}</td>
                        <td>
                            <button class="edit-btn" data-id="${item.cr399_servicerequestsid}">Edit</button>
                        </td>
                    </tr>
                `
            )).join("")

            recordsBody.innerHTML = html
        }
    })
}


document.addEventListener("click", (event) => {
    if(event.target.classList.contains("edit-btn")){
        console.log(event.target.dataset)
        requestId = event.target.dataset.id
        console.log(requestId)
        displayRecordOnForm(requestId)
    }
})

function getCustomers() {
    webapi.safeAjax({
        type: "GET",
        url: "/_api/cr399_customerses",
        contentType: "application/json",
        success: function (res) {
            allCustomerRecords = res.value
            console.log(allCustomerRecords)
            let defaultOption = document.createElement("option")
            defaultOption.value = ""
            defaultOption.textContent = "Select Customer"
            customerSelect.appendChild(defaultOption)
            const options = allCustomerRecords?.map(item => {
                let option = document.createElement("option")
                option.value = item.cr399_customersid
                option.textContent = item.cr399_customername
                customerSelect.appendChild(option)

                
            })
        }
    })
}

customerSelect.addEventListener("change", () => {
    customerId = customerSelect.value
    console.log(customerId)
})


function displayRecordOnForm(id){
    requestId = id;
    console.log("req id", requestId)
    const item = allRecords.find(item => item.cr399_servicerequestsid === id)
    requestTitle.value = item.cr399_requesttitle
    description.value = item.cr399_description
    customerSelect.value = item._cr399_customer_value
}




function saveRecords() {
    const record = {
        "cr399_requesttitle": requestTitle.value,
        "cr399_description": description.value,
        "cr399_Customer@odata.bind": `/cr399_customerses(${customerId})`
    }

    console.log(requestId)

    const type = requestId ? "PATCH" : "POST"
    const url = requestId ? `/_api/cr399_servicerequestses(${requestId})` : "/_api/cr399_servicerequestses"

    webapi.safeAjax({
        type: type,
        url: url,
        contentType: "application/json",
        data: JSON.stringify(record),
        success: function (res, status, xhr) {
            requestId = xhr.getResponseHeader("EntityId")
            console.log(res)
            form.reset();
            getRecords()
        }
    })
}


