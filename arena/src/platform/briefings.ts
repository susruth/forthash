import type { QuestContent } from "./model";
export type Topic = QuestContent["demo"];
type Briefing = {
  problem: string[];
  intuition: string[];
  refresher: [string, string];
  symbols: string;
  math: string[];
  deeper: [string, string];
  worked: string;
  steps: [string, string, string][];
  experiment: string;
  hint: string;
  second: QuestContent["check"] & { hint: string };
  handoff: string;
};
export const briefings: Record<Topic, Briefing> = {
  caesar: {
    problem: [
      "A messenger carries a note across a border. The guards may read it, copy it and put it back without leaving a trace. How could a sender make the note inconvenient to read while keeping it easy for the intended recipient to understand?",
      "One historical approach, associated with Julius Caesar, replaces each letter with another a fixed distance away in the alphabet. You can do it with a pencil and two strips of paper. The two correspondents have to agree on the distance before sending the note.",
      "We’ll call the original readable text the plaintext, the disguised version the ciphertext and the agreed distance the key. The rule that connects them is a cipher. For this experiment, use the 26 English letters in uppercase and leave out spaces and punctuation.",
    ],
    intuition: [
      "Write the alphabet on two strips. Keep the upper one still. Slide the lower one until D sits under A. Read across the strips and you’ll see B over E, C over F, and so on. Every pair is three places apart.",
      "The paper runs out at Z. Join the ends into rings and the problem disappears. From Y, three steps forward take you through Z and A to B. The starting letter counts as zero steps. Counting it as one would put every result one place too early.",
      "To send a message, find each original letter on the fixed ring and copy its partner. To read it, start on the other ring and look back. A fixed rotation never puts two original letters under one symbol, so there’s always exactly one way back.",
    ],
    refresher: [
      "Why start counting at zero?",
      "Imagine standing on A. You have travelled zero positions, so A gets the number 0. It takes one step to reach B and 25 to reach Z. The next step brings you back to A.",
    ],
    symbols:
      "Write P for the original position, C for the encrypted position and k for the forward shift. The expression “mod 26” means bring a number back into the range 0 through 25 by adding or subtracting whole turns of 26.",
    math: [
      "For encryption, start from P and add k. If the result reaches 26, subtract 26 to stay on the ring. For decryption, subtract the same distance from C. The formula above describes that return trip.",
      "A negative position is meaningful on a ring. Position −1 sits one step before A, which is Z. Adding 26 gives 25, the ordinary number for Z. Both descriptions point to the same place.",
      "An easy check is to undo your work. If you move forward by the original distance and recover the exact encrypted letter, both the direction and the wraparound were consistent.",
    ],
    deeper: [
      "How many distinct rotations are there?",
      "A shift of 26 is a full turn, so it changes nothing. A shift of 27 behaves exactly like 1. There are only 26 distinct settings, including the unchanged alphabet. Repeated letters also stay repeated, which makes this a teaching model unsuitable for private communication.",
    ],
    worked:
      "A curator labelled a box of maps with the three-letter inscription PDS. The curator’s notes specify a forward rotation of three. Read one symbol at a time, then test a spare label that crosses A.",
    steps: [
      [
        "Locate the first letter",
        "P is 15 steps from A. Move back three places. Position 12 is M. Follow the ring through O and N to confirm the count.",
        "15-3=12",
      ],
      [
        "Read the middle",
        "D is position 3. Three steps back reach the origin of the ring. Zero represents the letter A, so keep it in the message.",
        "3-3=0",
      ],
      [
        "Finish the label",
        "S has position 18. Subtracting three gives 15, or P. Together the symbols spell MAP. Forward rotation gives PDS again.",
        "18-3=15",
      ],
      [
        "Check a boundary",
        "Try a spare label marked B. The same key gives −2. Add a full turn to get 24, or Y. Check by moving Y forward three places.",
        "(1-3)\\bmod 26=24",
      ],
    ],
    experiment:
      "Try changing the shift from 3 to 4. Which letter crosses the boundary? Click a letter on the outer ring or choose one from the menu to inspect its mapping. Set the shift to zero and predict what will happen to the whole word.",
    hint: "Put your finger on A. Move forward once to reach B, then take one more step.",
    second: {
      question: "A sender turns Z forward one place. What goes on the page?",
      options: ["A", "Y", "Z"],
      correct: 0,
      explanation: "The step after Z starts the alphabet again at A.",
      hint: "Follow the forward direction across the join in the ring.",
    },
    handoff:
      "The courier’s message uses a different rotation. Read the assignment inputs carefully and decide which direction will recover the original text. Use the wire values to check your reasoning before submitting.",
  },
  vigenere: {
    problem: [
      "Imagine a radio operator who sends the same call sign several times. With one fixed alphabet rotation, identical letters always produce identical symbols. A listener might recognize the rhythm of the call sign without understanding the rest of the message.",
      "Can a sender change the rotation as the message goes by, without agreeing on a separate number for every letter? A short keyword gives both correspondents a compact set of instructions they can repeat.",
      "This family of methods uses several substitution alphabets. We’ll study the repeating-key version commonly called the Vigenère cipher. It is a historical example of using a shared secret to keep two people synchronized.",
    ],
    intuition: [
      "Suppose your key is BC. B means move one place and C means move two. Take one instruction for each message letter. After the second instruction, start from B again. For four letters, the instructions read BCBC.",
      "Write AAAA on the top line and BCBC directly underneath. The first A becomes B, the next A becomes C, and the pair repeats. The same original letter now has more than one possible appearance. Which one you see depends on its position.",
      "The repeated line is called the key stream. Stop it as soon as it covers the message, even if that means stopping partway through the keyword. In this briefing we use uppercase letters only. Both sides must handle spaces and punctuation consistently or their instructions can drift apart.",
    ],
    refresher: [
      "How do alphabet positions work?",
      "A means zero, B means one, and Z means 25. Move forward to encrypt and back to undo a shift. After Z the next letter is A. Before A the previous letter is Z.",
    ],
    symbols:
      "Number the message positions from zero. Write i for a position and m for the number of letters in the keyword. The small numbers below a letter are indices. They tell you which item to read. The symbol k means the original keyword and K means its expanded stream.",
    math: [
      "The first equation picks a keyword position. Divide i by m and keep the remainder. That’s what “mod m” means. A two-letter key uses keyword positions 0, 1, 0, 1 and so on. At message position 5, the remainder is 1.",
      "In the second equation, C is the encrypted text and P is the original. At each position, remove that position’s key shift from the encrypted letter number. Bring the result back into the alphabet with mod 26. Add 26 if the subtraction takes you below zero.",
      "There are two different cycles here. One wraps the pointer around the keyword. The other wraps a letter around the alphabet. Changing the length of a keyword changes the first cycle while leaving the second alone.",
    ],
    deeper: [
      "What happens if the key is only one letter?",
      "Every position uses the same alphabet. This is exactly a fixed rotation. Longer repeated keywords still leave patterns at regular intervals. Repetition is the reason this historical technique cannot provide modern confidentiality.",
    ],
    worked:
      "The instrument shop needs to send the word BALM using the keyword BC. Read the keyword as alternating shifts of one and two. This time we are preparing a transmission, so the movement is forward.",
    steps: [
      [
        "Align the strips",
        "Four message letters require four key letters. Repeat BC twice. In the first column, B has value 1 and its key B also has value 1. The output is C.",
        "1+1=2",
      ],
      [
        "Compare two routes",
        "A in the second column has position zero. Its key is C, so it moves two steps to C. Two different input letters have now produced the same output at different positions.",
        "0+2=2",
      ],
      [
        "Restart the keyword",
        "The next position is index 2. Dividing by 2 leaves zero, so return to B. L has value 11. Moving it one place gives M.",
        "11+1=12",
      ],
      [
        "Verify the transmission",
        "M has value 12. Its key C adds two, giving O. The complete ciphertext is CCMO. To check the last column, remove two from O and confirm M returns.",
        "(14-2)\\bmod 26=12",
      ],
    ],
    experiment:
      "Type a message with repeated letters. Try the keyword SUN, then compare it with the single letter B. Select a column in the strip. Trace the highlighted row and column in the tableau to their intersection.",
    hint: "Index the five key letters from left to right. Begin again at S after the first three letters.",
    second: {
      question: "Which keyword keeps every letter unchanged?",
      options: ["B", "AZ", "A"],
      correct: 2,
      explanation: "The letter A supplies a zero shift at every position.",
      hint: "An unchanged message needs a shift of zero in every column.",
    },
    handoff:
      "The assignment uses another keyword and a different message length. First establish how far the instructions should extend. Keep the columns aligned while you inspect intermediate results in the laboratory.",
  },
  xor: {
    problem: [
      "A remote station has a row of lamps. Each lamp is either on or off. The station can send a pattern of pulses, and each pulse toggles the lamp at the corresponding position. How can an operator restore the original pattern without writing down its starting state?",
      "Think about a light switch. Press it twice and the room returns to its original brightness. That simple observation leads to a useful mathematical operation called exclusive OR, usually written XOR.",
      "XOR operates on pairs of binary digits. A binary digit, or bit, has just two values. We’ll use 0 for off and 1 for on. Eight bits together form a byte. We can practise with four bits first because every position follows exactly the same rule.",
    ],
    intuition: [
      "Treat the first row as the current state and the second as an instruction sheet. This second row is called a mask. A zero tells the operator to leave a lamp alone. A one tells the operator to flip it.",
      "If the first lamp is off and the mask is 1, the result is on. If the first lamp is already on and the mask is 1, the result is off. That last case is why we call the rule exclusive. Exactly one of the two input bits must be on for the output to be on.",
      "You can also think of XOR as a difference detector. Matching bits give zero and different bits give one. This works whichever row you read first. The mask metaphor is helpful when one row has a special role, but the operation itself treats both rows equally.",
    ],
    refresher: [
      "How do I read a binary number?",
      "From right to left the positions are worth 1, 2, 4, 8 and so on. Add the values of the positions marked 1. For example 1010 means eight plus two. Keep the leading zeroes when lining up two rows.",
    ],
    symbols:
      "The plus sign inside a circle means XOR. Write x for the original pattern and m for the mask. Parentheses tell you to do the operation inside them first. The equals sign says that both sides produce the same pattern.",
    math: [
      "Look at just one column. If its mask is zero, applying the rule twice leaves the bit alone both times. If its mask is one, the first application flips the bit and the second flips it back. Those are the only possible mask values, so the equation holds for every column.",
      "The columns are independent. In ordinary binary addition, two ones in one column can carry a one into the next. XOR has no carry. Once you finish a column you can forget it and move to any other position.",
      "This makes a quick consistency test possible. Apply a mask, then apply the identical mask again. A mismatch means that a bit changed somewhere or the two masks were aligned differently.",
    ],
    deeper: [
      "Does an XOR mask always protect a message?",
      "No. A public mask is easy to reverse. Even a secret mask used twice can expose relationships between messages. A one-time pad requires a fresh, secret, uniformly random mask as long as the message. Our short patterns are for understanding the operation.",
    ],
    worked:
      "A bench instrument shows 1010. Its four control switches are set to 0011. Keep the leading zeroes and compare the columns from left to right. Predict each output before revealing the next step.",
    steps: [
      [
        "First column",
        "The first input is 1 and the first mask bit is 0. Leave the lamp on. The output starts with a one.",
        "1\\oplus0=1",
      ],
      [
        "Second column",
        "The input is 0 and the mask is 0. The lamp stays off. The first two output positions now read 10.",
        "0\\oplus0=0",
      ],
      [
        "Third column",
        "Both inputs are 1. Flip the lit lamp off and record zero. There is no carry into the column on its left.",
        "1\\oplus1=0",
      ],
      [
        "Fourth column",
        "The input is 0 and the mask is 1. Flip the lamp on. The result is 1001. Applying 0011 again toggles only the last two positions and restores 1010.",
        "0\\oplus1=1",
      ],
    ],
    experiment:
      "Click either input row to change individual bits. Watch the highlighted truth table row for the selected column. Try making the two input patterns identical, then change just one bit. Can you predict which output will light up?",
    hint: "Every 1 in the mask toggles a bit. Look for the row with no toggle instructions.",
    second: {
      question: "What does 1111 XOR 1111 produce?",
      options: ["1111", "0000", "1110"],
      correct: 1,
      explanation:
        "Every pair matches. Each position independently produces zero.",
      hint: "Check a single column first. Both inputs are on.",
    },
    handoff:
      "The station uses eight lamps. The rule stays exactly the same. Compare the two supplied rows column by column and use your prediction to check the output in the laboratory.",
  },
  quantum: {
    problem: [
      "An archive may need to stay private for decades. The machine that stores a copy today need never be the machine that eventually reads it. This separation between collection and computation is the central risk in this assignment.",
      "We’ll use a small, fictional archive and a one-qubit instrument. The instrument lets you examine probabilities and interference before you encounter the larger mathematical problem.",
    ],
    intuition: [
      "A classical bit records a zero or a one. A qubit can be prepared in a state with a contribution from each possible measurement outcome. Those contributions are called amplitudes.",
      "Amplitudes can reinforce or cancel. Two states can give the same measurement probabilities now and still behave differently after another operation. Try changing the sign of the second amplitude between two gate applications.",
    ],
    refresher: [
      "What does a gate do?",
      "A gate transforms a quantum state. In the ideal model, applying a reversible gate leaves enough information to undo it. Measurement is different. It produces one classical observation and generally changes the state.",
    ],
    symbols:
      "The symbol ψ names the state. The bracketed labels |0⟩ and |1⟩ name the two basis states. The Greek letters α and β stand for their amplitudes. Vertical bars around an amplitude mean its magnitude.",
    math: [
      "Square each magnitude to find the probability of the corresponding outcome. Together the probabilities must add to one. Our examples use real amplitudes, though in general they can be complex numbers.",
      "A Hadamard gate, H, takes the sum and difference of the two amplitudes and divides each by the square root of two. A Z gate keeps the first amplitude and reverses the sign of the second.",
    ],
    deeper: [
      "What does the archive expose?",
      "Textbook RSA represents a message by an integer smaller than the modulus N. With public exponent e, a sender raises the message to e and retains the remainder after division by N. For example, raising 2 to 3 gives 8, still 8 after reduction modulo 55. The archive uses different parameters.",
    ],
    worked:
      "Prepare one qubit in the zero state. Track amplitudes before calculating probabilities. Keep the system unmeasured between gates.",
    steps: [
      [
        "Prepare",
        "Only the first basis state contributes. Measuring now would always give zero.",
        "(1,0)",
      ],
      [
        "Mix",
        "One Hadamard gate splits the amplitude evenly. Each squared magnitude is one half.",
        "(1/\\sqrt 2,1/\\sqrt 2)",
      ],
      [
        "Recombine",
        "A second H adds the equal amplitudes in the first output and subtracts them in the second. The second contribution cancels exactly.",
        "(1,0)",
      ],
      [
        "Change the sign",
        "Repeat the experiment with Z between the two H gates. Now the first output cancels and the second survives.",
        "H Z H |0\\rangle=|1\\rangle",
      ],
    ],
    experiment:
      "Use Reset before comparing the two sequences. Watch how a sign change can leave the immediate probabilities untouched while changing a later result.",
    hint: "Separate the moment a copy is obtained from the moment a computation can be performed.",
    second: {
      question:
        "Which pair of real amplitudes gives equal measurement probabilities?",
      options: ["1 and 0", "0.6 and 0.8", "1/√2 and −1/√2"],
      correct: 2,
      explanation:
        "Both squared magnitudes equal one half, even with opposite signs.",
      hint: "Square the magnitudes before comparing the two contributions.",
    },
    handoff:
      "The archive is an educational instance. A one-qubit demonstration illustrates interference only. It does not predict the resources needed for large cryptographic systems. Use the full research laboratory to investigate the fictional parameters.",
  },
};
