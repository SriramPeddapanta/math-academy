import { Difficulty, Operator, MathProblem } from '../types';

/**
 * Helper to generate random integer within range [min, max] (inclusive)
 */
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Creates unique multiple-choice options, including the correct answer
 */
function generateOptions(correctAnswer: number, operator: Operator, difficulty: Difficulty): number[] {
  const optionsSet = new Set<number>();
  optionsSet.add(correctAnswer);

  let possibleFoils: number[] = [];

  // Generate plausible mistake offsets
  if (correctAnswer === 0) {
    possibleFoils = [1, 2, 3, 4, 5];
  } else if (operator === 'multiplication' || operator === 'division') {
    possibleFoils = [
      correctAnswer + 1,
      correctAnswer - 1,
      correctAnswer + 2,
      correctAnswer - 2,
      correctAnswer + 5,
      correctAnswer - 5,
      correctAnswer + 10,
      correctAnswer - 10,
    ];
    // Add variations like off-by-one factors
    if (correctAnswer > 5) {
      possibleFoils.push(Math.round(correctAnswer * 1.5));
      possibleFoils.push(Math.round(correctAnswer * 0.5));
    }
  } else {
    // Addition & subtraction foils
    possibleFoils = [
      correctAnswer + 1,
      correctAnswer - 1,
      correctAnswer + 2,
      correctAnswer - 2,
      correctAnswer + 10,
      correctAnswer - 10,
      correctAnswer + 5,
      correctAnswer - 5,
    ];
  }

  // Filter out any negative responses where correct answer isn't negative
  possibleFoils = possibleFoils.filter(num => num >= 0 && num !== correctAnswer);

  // Shuffle possibilities
  possibleFoils.sort(() => Math.random() - 0.5);

  // Take first 3 and insert
  for (const foil of possibleFoils) {
    if (optionsSet.size < 4) {
      optionsSet.add(foil);
    }
  }

  // If still not enough options (unlikely but safe), add sequential numbers
  let backup = correctAnswer + 1;
  while (optionsSet.size < 4) {
    if (backup >= 0) {
      optionsSet.add(backup);
    }
    backup++;
  }

  // Convert to array and shuffle
  return Array.from(optionsSet).sort(() => Math.random() - 0.5);
}

/**
 * Primary equation generator
 */
export function generateProblem(operator: Operator, difficulty: Difficulty): MathProblem {
  let num1 = 0;
  let num2 = 0;
  let answer = 0;
  let question = '';

  switch (operator) {
    case 'addition':
      if (difficulty === 'easy') {
        num1 = getRandomInt(1, 9);
        num2 = getRandomInt(1, 9);
      } else if (difficulty === 'medium') {
        num1 = getRandomInt(10, 49);
        num2 = getRandomInt(1, 25);
      } else {
        // hard
        num1 = getRandomInt(50, 450);
        num2 = getRandomInt(50, 450);
      }
      answer = num1 + num2;
      question = `${num1} + ${num2} = ?`;
      break;

    case 'subtraction':
      if (difficulty === 'easy') {
        num1 = getRandomInt(1, 10);
        num2 = getRandomInt(1, num1); // Ensure answer is non-negative
      } else if (difficulty === 'medium') {
        num1 = getRandomInt(20, 99);
        num2 = getRandomInt(10, num1);
      } else {
        // hard
        num1 = getRandomInt(100, 500);
        num2 = getRandomInt(50, num1);
      }
      answer = num1 - num2;
      question = `${num1} - ${num2} = ?`;
      break;

    case 'multiplication':
      if (difficulty === 'easy') {
        num1 = getRandomInt(1, 5);
        num2 = getRandomInt(1, 5);
      } else if (difficulty === 'medium') {
        num1 = getRandomInt(2, 10);
        num2 = getRandomInt(2, 9);
      } else {
        // hard
        num1 = getRandomInt(5, 12);
        num2 = getRandomInt(6, 15);
      }
      answer = num1 * num2;
      question = `${num1} × ${num2} = ?`;
      break;

    case 'division':
      // To get simple division without fractions, we generate divisor and answer first!
      if (difficulty === 'easy') {
        num2 = getRandomInt(1, 5); // divisor
        answer = getRandomInt(1, 5); // quotient
      } else if (difficulty === 'medium') {
        num2 = getRandomInt(2, 10); // divisor
        answer = getRandomInt(2, 10); // quotient
      } else {
        // hard
        num2 = getRandomInt(4, 15); // divisor
        answer = getRandomInt(4, 15); // quotient
      }
      num1 = num2 * answer; // dividend
      question = `${num1} ÷ ${num2} = ?`;
      break;
  }

  const options = generateOptions(answer, operator, difficulty);

  return {
    num1,
    num2,
    operator,
    question,
    answer,
    options,
  };
}

/**
 * Creates a block of questions for a complete Quiz
 */
export function generateQuizSet(operator: Operator, difficulty: Difficulty, count: number = 10): MathProblem[] {
  const list: MathProblem[] = [];
  for (let i = 0; i < count; i++) {
    list.push(generateProblem(operator, difficulty));
  }
  return list;
}
