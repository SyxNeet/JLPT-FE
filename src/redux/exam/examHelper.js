export const EXAM_MODE = {
  PRACTICE: "practice",
  STRICT: "strict",
};

export function checkQuizAnswer(quiz) {
  const { question_type, list_answer, user_answer } = quiz;

  if (!user_answer?.length) {
    return false;
  }

  // multiple choice
  if ([1, 2, 3].includes(question_type)) {
    const correctAnswersCount = list_answer.filter(
      ({ correct }) => correct
    ).length;

    // missing answers
    if (correctAnswersCount !== user_answer.length) {
      return false;
    }

    for (const selectedIndex of user_answer) {
      // choose wrong answer
      if (!list_answer[selectedIndex].correct) {
        return false;
      }
    }

    return true;
  } else if (question_type === 5) {
    // drag answers to selection box
    const correctAnswers = list_answer
      .filter(({ correct }) => correct)
      .map(({ id }) => +id + 1);
    const userAnswers = [...user_answer].sort();

    if (
      userAnswers.length < 1 ||
      correctAnswers.length !== userAnswers.length
    ) {
      return false;
    }

    for (let i = 0; i < correctAnswers.length; i++) {
      if (correctAnswers[i] !== userAnswers[i]) {
        return false;
      }
    }

    return true;
  } else if ([4, 6].includes(question_type)) {
    // matching || order answers
    const orders = user_answer.map((order) => +list_answer[order - 1]?.order);

    // check if the order of selected items are sorted in ascending order
    for (let i = 0; i < orders.length; i++) {
      if (orders[i] !== i + 1) {
        return false;
      }
    }

    return true;
  }

  return false;
}
