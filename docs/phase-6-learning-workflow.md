# Digital Electronics learning workflow

Open **Digital Electronics** in the world controls. The panel shows the assignment list, the active attempt and its progress. The public bootstrap list is empty. You can walk through the painting immediately, choose **Pure art exploration**, or try **Synthetic practice demo**. All instructor-authored question text and answer choices are displayed in the order supplied by the unit. [Assignment compatibility](phase-6-assignment-compatibility.md) · [Teacher publishing](phase-6-teacher-publishing.md)

## World practice

1. Choose **World practice**, select a published assignment and choose **Start assignment**. Use **Refresh list** to read the current manifest. When an attempt exists, the replacement confirmation also applies to starting the same unit again.
2. Begin walking from **Original Painting View** to reveal the active floating arrows and ground circles. Q01 is 10 m down the road. Four-question units use Q01–Q04. Five-question units also use Q05. Pending questions use gold. Passed questions use green with a check beside the question ID.
3. Approach an arrow. Press **X** with focus in the world or click the nearby **Open Q…** prompt. Solid obstacles, distance and the current assignment determine eligibility. You can visit questions in any order. [Marker positions and access](phase-6-marker-layout.md)
4. Open **Watch Question Video** if needed, choose one answer and select **Submit Answer**. Version 1 has four options and one accepted label. Version 2 has three or four options and one or more accepted labels. Each submission contains a single selected label. Any accepted label passes the question.
5. After an incorrect answer, choose again. After a correct answer, the progress count advances once and the explanation becomes available. Passed questions remain reviewable. **Close** or **Escape** returns to the world. The dialog suspends movement and clears held input while the scene continues rendering.
6. In a published practice attempt, pass every active question in any order. At 4/4 or 5/5, **Open Google Form** appears below the explanation in the question you just answered. Every active question shows the same link when reviewed, and the **Digital Electronics** menu also provides it. Google Forms opens only when selected and receives submissions externally.

The browser loads a unit only when the current valid manifest lists its exact filename. It bypasses the fetch cache, rejects redirects and validates the unit before using it. The unit ID and normalized title must agree with the manifest entry. During a confirmed replacement, you can continue walking and the current arrow states stay visible. Question prompts resume when the request settles. Failure or cancellation retains the previous attempt and Form eligibility. A successful replacement starts with the new unit's pending questions. **Refresh list** retries a failed manifest request and leaves the active attempt available. [Loader](../src/education/loader.js) · [Replacement regression](../tests/phase-6-refinement.mjs)

Progress lives in memory. **Original Painting View** hides the markers at the starting pose and restores them when walking resumes. It keeps passes and Form eligibility. Sky, lighting, quality and fullscreen changes also preserve progress. A full page reload or a confirmed, successfully loaded replacement starts a fresh attempt. Failed and cancelled replacements keep Form access for the original completed attempt. [Session tests](../tests/education-session.test.mjs)

## Pure art and demos

| Mode | How to use it |
| --- | --- |
| **Pure art exploration** | Walk through the world with the normal navigation, lighting, sky, wind and sound controls. Your current practice attempt is available when you switch back. |
| **Synthetic practice demo** | Under **World practice**, open **Synthetic practice demo**, then choose **4 questions · v1** or **5 questions · v2**. The fixtures use invented words and shapes. Both can be completed, and the five-question version includes three- and four-option examples. Demo completion is shown in the app. Demo questions have no external videos or Form URL. |

## External links and sound

Question videos, unlocked explanation videos and the completed practice Form use explicit links to validated HTTPS URLs. They open in a new tab with `noopener noreferrer` and no referrer. The original tab keeps the open question, position and progress. The application does not embed or autoplay the video, track whether it was watched or check Form submission. If environmental sound was enabled, the existing page visibility handler pauses it when the world tab is hidden and restores the same ambience and volume on return. [Environment audio controls](phase-5.6-audio.md) · [Dialog Form verification](phase-6-refinement.md#form-access-from-every-question)
