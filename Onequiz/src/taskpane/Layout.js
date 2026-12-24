

// This function updates the question and answer choices based on the current question index
export function updateQuestion(index, quizquestions) {

  // remove event lsistener from the check answer button to avoid multiple event listeners being added
  let checkAnswerButton = document.getElementById("check-answer");
  let newCheckAnswerButton = checkAnswerButton.cloneNode(true);
  checkAnswerButton.parentNode.replaceChild(newCheckAnswerButton, checkAnswerButton);


  //Setting the current question index and displaying the first question
      let currentQuestionIndex = index;
      let questionNumberElement = document.getElementById("question-number");
      questionNumberElement.textContent = `Question ${currentQuestionIndex + 1} of ${quizquestions.length}`;

      //clear the previous answer choices
      let answerElement = document.getElementById("question_answer");
      answerElement.innerHTML = "";


      let questionElement = document.getElementById("question");
      questionElement.textContent = quizquestions[currentQuestionIndex].question;

      let questionType = quizquestions[currentQuestionIndex].questionType;

      // Displaying the answer choices based on the question type

      //this needs effecienyc work like the double storing of options and the answer
      if (questionType === "multiple_choice") {
        let answerElement = document.getElementById("question_answer");
        for ( let choice in quizquestions[currentQuestionIndex].choices) {
          let choiceElement = document.createElement("input");
          choiceElement.type = "radio";
          choiceElement.name = "answer";
          choiceElement.value = quizquestions[currentQuestionIndex].choices[choice];
          answerElement.appendChild(choiceElement);

          let labelElement = document.createElement("label");
          labelElement.textContent = quizquestions[currentQuestionIndex].choices[choice];
          answerElement.appendChild(labelElement);

          
        }

        // Adding event listener to the check answer button
        let checkAnswerButton = document.getElementById("check-answer");
        checkAnswerButton.addEventListener("click", function(event) {
          event.preventDefault();
         
        let selectedAnswer = document.querySelector('input[name="answer"]:checked');
         console.log("selected ",selectedAnswer.value);
         console.log("answer ", quizquestions[currentQuestionIndex].correctAnswer);

        if (selectedAnswer.value === quizquestions[currentQuestionIndex].correctAnswer) {
          let labelElement = selectedAnswer.nextSibling;
          labelElement.style.color = "green";
        }
        else {
          let labelElement = selectedAnswer.nextSibling;
          labelElement.style.color = "red";
        }})




      }
      else if (questionType === "short_answer") {
        let answerElement = document.getElementById("question_answer");
        let textInputElement = document.createElement("input");
        textInputElement.type = "text";
        textInputElement.name = "answer";
        answerElement.appendChild(textInputElement);
        const feedbackElement = document.createElement("div");
        feedbackElement.setAttribute("role", "status");
        answerElement.appendChild(feedbackElement);

        // Adding event listener to the check answer button
        let checkAnswerButton = document.getElementById("check-answer");
        checkAnswerButton.addEventListener("click", function(event) {
        event.preventDefault();
        const userAnswer = textInputElement.value.trim();
        const question = quizquestions[currentQuestionIndex];

        if (!userAnswer) {
          feedbackElement.textContent = "Enter an answer first.";
          return;
        }

        checkAnswerButton.disabled = true;
        feedbackElement.textContent = "Checking answer...";
        fetch("api/check-answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: question.question,
            correctAnswer: question.correctAnswer,
            userAnswer,
          }),
        })
          .then(async (response) => {
            if (!response.ok) {
              throw new Error(`Answer check failed with status ${response.status}`);
            }
            return response.json();
          })
          .then(({ correct }) => {
            if (typeof correct !== "boolean") {
              throw new Error("Answer check returned an invalid result");
            }
            textInputElement.style.backgroundColor = correct ? "green" : "red";
            feedbackElement.textContent = correct ? "Correct" : "Incorrect";
          })
          .catch((error) => {
            console.error("Failed to check short answer:", error);
            feedbackElement.textContent = "Unable to check answer. Please try again.";
          })
          .finally(() => {
            checkAnswerButton.disabled = false;
          });
        });
      }

    }














