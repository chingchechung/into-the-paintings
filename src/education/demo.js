function question(id, title, prompt, options, answer, explanationText) {
  return {
    id, title, prompt, options,
    questionVideoUrl: null,
    explanationVideoUrl: null,
    explanationText,
    ...(Array.isArray(answer) ? { correctOptions: answer } : { correctOption: answer }),
  };
}

// Synthetic practice examples. Published units use the separately validated teacher contract.
export const demoAssignments = {
  four: {
    schemaVersion: 1,
    unitId: 'demo-four',
    title: 'Demo · Four questions (v1)',
    googleFormUrl: null,
    questions: [
      question('Q01', 'Warm colour', 'Select Amber from the list.', ['Indigo', 'Amber', 'Moss', 'Silver'], 'B',
        'Amber is the requested colour. In this demo, each question accepts one answer.'),
      question('Q02', 'In the sky', 'Which item belongs in the sky?', ['Door', 'Lamp', 'Roof', 'Star'], 'D',
        'Star is the only item in this list that belongs in the sky.'),
      question('Q03', 'Count the dots', 'How many dots are in this row? ● ● ●', ['Three', 'One', 'Four', 'Two'], 'A',
        'Count the dots from left to right. There are three.'),
      question('Q04', 'Village arrival', 'Choose the word Village.', ['Hillside', 'Sky', 'Village', 'Window'], 'C',
        'Village matches the requested word. You can revisit a passed arrow at any time.'),
    ],
  },
  five: {
    schemaVersion: 2,
    unitId: 'demo-five',
    title: 'Demo · Five questions (v2)',
    googleFormUrl: null,
    questions: [
      question('Q01', 'Warm colours', 'Choose either warm colour. Select one answer.', ['Amber', 'Indigo', 'Gold'], ['A', 'C'],
        'Either Amber or Gold passes. You only need to select one accepted answer.'),
      question('Q02', 'Places outdoors', 'Choose one outdoor place.', ['Cup', 'Hillside', 'Lantern', 'Garden'], ['B', 'D'],
        'Either Hillside or Garden is accepted in this four-choice example.'),
      question('Q03', 'Count the marks', 'How many marks are in the row? ✦ ✦', ['Two', 'Five', 'One'], ['A'],
        'There are two marks. A v2 question can also accept a single answer.'),
      question('Q04', 'Night sky', 'Choose one thing you can see in the sky.', ['Door', 'Moon', 'Star', 'Fence'], ['B', 'C'],
        'Either Moon or Star answers the question.'),
      question('Q05', 'The last arrow', 'Which label identifies this question?', ['Q02', 'Q05', 'Q03'], ['B'],
        'Q05 is active in the five-question demo.'),
    ],
  },
};
