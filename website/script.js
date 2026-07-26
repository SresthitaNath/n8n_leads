const form = document.getElementById("leadForm");

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    const formData = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        query: document.getElementById("query").value,
        visitedPages: document.getElementById("visitedPages").value
    };

    try {

        const response = await fetch(
            "http://localhost:5678/webhook-test/lead-enquiry",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            }
        );

        const result = await response.json();

        console.log("n8n response:", result);

        if (response.ok) {

            // Parse Groq response if it is inside choices
            let aiData = result;

            if (result.choices && result.choices[0]?.message?.content) {

                aiData = JSON.parse(
                    result.choices[0].message.content
                );

            }

            alert(
                `Lead profiled successfully\n\n` +
                `Category: ${aiData.category || "Not available"}\n` +
                `Confidence: ${aiData.confidence || 0}%`
            );

        } else {

            alert("Submission failed.");

        }

        form.reset();

    } catch (error) {

        alert("Something went wrong.");

        console.error(error);

    }

});