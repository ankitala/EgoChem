(() => {
  "use strict";

  const element = (tag, className) => {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  };

  function frameDescription(frame, index, count) {
    const label = frame.label || `Frame ${index + 1} of ${count}`;
    return label + (frame.evidence ? ", evidence frame" : "");
  }

  function frameCell(frame, index, count, moving) {
    const item = element("li", "input-cell");
    const button = element("button", "input-frame");
    const photo = element("img", "input-photo");
    button.type = "button";
    button.dataset.frameIndex = index;
    button.setAttribute(
      "aria-label",
      "Enlarge " + frameDescription(frame, index, count),
    );
    if (moving) button.tabIndex = -1;
    if (frame.evidence) button.classList.add("is-evidence");
    photo.src = frame.src;
    photo.loading = "lazy";
    photo.decoding = "async";
    photo.draggable = false;
    photo.alt = "";
    button.append(photo);
    if (frame.label) {
      const tag = element("span", "input-timestamp");
      tag.setAttribute("aria-hidden", "true");
      tag.textContent = frame.label;
      button.append(tag);
    }
    item.append(button);
    return item;
  }

  // Native horizontal scrolling also works with a trackpad, a finger, or the arrow keys.
  // The middle copy has a full sequence on either side, including at the loop boundary.
  function runFilm(rail, sequence, count, enlarge) {
    const controller = new AbortController();
    const events = { signal: controller.signal };
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let cycle = 0,
      position = 0;
    let raf = 0,
      previous = 0,
      resumeTimer = 0;
    let onscreen = false,
      keyboard = false,
      pressed = false,
      dragged = false;
    let mouseDrag = null;

    function inMiddle(value) {
      return cycle + (((value % cycle) + cycle) % cycle);
    }
    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      previous = 0;
    }
    function advance(now) {
      if (previous) {
        const seconds = Math.min(now - previous, 80) / 1000;
        position = inMiddle(position + seconds * (cycle / count / 4.6));
        rail.scrollLeft = position;
      }
      previous = now;
      raf = requestAnimationFrame(advance);
    }
    function update() {
      if (
        !onscreen ||
        !cycle ||
        reduced.matches ||
        document.hidden ||
        keyboard ||
        pressed ||
        resumeTimer ||
        document.querySelector("dialog[open]")
      ) {
        stop();
      } else if (!raf) {
        position = inMiddle(rail.scrollLeft);
        rail.scrollLeft = position;
        raf = requestAnimationFrame(advance);
      }
    }
    function resumeLater() {
      stop();
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        resumeTimer = 0;
        update();
      }, 700);
    }
    function measure() {
      const width = sequence.getBoundingClientRect().width;
      if (!width || width === cycle) return;
      const progress = cycle ? (inMiddle(rail.scrollLeft) - cycle) / cycle : 0;
      cycle = width;
      position = cycle * (1 + progress);
      rail.scrollLeft = position;
      update();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      update();
    });
    visibility.observe(rail);
    const size = new ResizeObserver(measure);
    size.observe(sequence);
    measure();
    document.addEventListener("visibilitychange", update, events);
    reduced.addEventListener("change", update, events);
    for (const dialog of document.querySelectorAll("dialog")) {
      dialog.addEventListener("toggle", update, events);
      dialog.addEventListener("close", update, events);
    }
    rail.addEventListener(
      "focus",
      () => {
        keyboard = rail.matches(":focus-visible");
        update();
      },
      events,
    );
    rail.addEventListener(
      "blur",
      () => {
        keyboard = false;
        update();
      },
      events,
    );

    rail.addEventListener(
      "keydown",
      (event) => {
        if (event.target !== rail || !cycle) return;
        const step = cycle / count;
        const index =
          Math.round((inMiddle(rail.scrollLeft) - cycle) / step) % count;
        let target;
        switch (event.key) {
          case "ArrowLeft":
            target = index - 1;
            break;
          case "ArrowRight":
            target = index + 1;
            break;
          case "Home":
            target = 0;
            break;
          case "End":
            target = count - 1;
            break;
          case "Enter":
            event.preventDefault();
            enlarge(index);
            return;
          default:
            return;
        }
        event.preventDefault();
        keyboard = true;
        stop();
        rail.scrollLeft = cycle + ((target + count) % count) * step;
      },
      events,
    );

    rail.addEventListener(
      "wheel",
      (event) => {
        if (event.deltaX || event.shiftKey) resumeLater();
      },
      { ...events, passive: true },
    );
    rail.addEventListener(
      "scroll",
      () => {
        if (resumeTimer && !pressed) resumeLater(); // Wait for touch momentum to settle.
      },
      { ...events, passive: true },
    );
    rail.addEventListener(
      "pointerdown",
      (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        keyboard = false;
        pressed = true;
        dragged = false;
        stop();
        if (event.pointerType === "mouse") {
          mouseDrag = {
            id: event.pointerId,
            x: event.clientX,
            left: rail.scrollLeft,
          };
        }
      },
      events,
    );
    rail.addEventListener(
      "pointermove",
      (event) => {
        if (!mouseDrag || event.pointerId !== mouseDrag.id || !cycle) return;
        const dx = event.clientX - mouseDrag.x;
        if (!dragged && Math.abs(dx) < 5) return;
        if (!dragged) rail.setPointerCapture(event.pointerId);
        dragged = true;
        rail.classList.add("is-dragging");
        rail.scrollLeft = inMiddle(mouseDrag.left - dx);
      },
      events,
    );
    function release() {
      if (!pressed) return;
      pressed = false;
      mouseDrag = null;
      rail.classList.remove("is-dragging");
      resumeLater();
    }
    window.addEventListener("pointerup", release, events);
    window.addEventListener("pointercancel", release, events);
    window.addEventListener("blur", release, events);
    rail.addEventListener(
      "click",
      (event) => {
        const button = event.target.closest("[data-frame-index]");
        if (button && !dragged) enlarge(Number(button.dataset.frameIndex));
      },
      events,
    );
    return () => {
      controller.abort();
      visibility.disconnect();
      size.disconnect();
      clearTimeout(resumeTimer);
      stop();
    };
  }

  window.mountTaskInput = (host, plate, openImage) => {
    const { heading, evidenceColor, frames } = plate.input;
    const head = element("div", "task-input-head");
    const title = element("h3", "task-input-title");
    title.textContent = heading;
    head.append(title);
    if (evidenceColor) {
      host.style.setProperty("--evidence-ink", evidenceColor);
      const key = element("span", "task-evidence-key");
      key.textContent = "Evidence frame";
      head.append(key);
    }
    host.append(head);
    return mountFrameStrip(
      host,
      frames,
      plate.title,
      heading.startsWith("Video"),
      openImage,
    );
  };

  function mountFrameStrip(host, frames, title, moving, openImage) {
    const rail = element(
      "div",
      moving ? "input-rail film-rail" : "input-rail still-rail",
    );
    const track = element("div", "input-track");
    const seq = element("ol", "input-sequence");
    for (const [index, frame] of frames.entries())
      seq.append(frameCell(frame, index, frames.length, moving));
    const enlarge = (index) => {
      const frame = frames[index];
      const caption =
        title + " · " + frameDescription(frame, index, frames.length);
      openImage(frame.src, caption, caption);
    };
    host.append(rail);
    rail.append(track);
    if (!moving) {
      rail.style.setProperty("--still-count", frames.length);
      track.append(seq);
      rail.addEventListener("click", (event) => {
        const button = event.target.closest("[data-frame-index]");
        if (button) enlarge(Number(button.dataset.frameIndex));
      });
      return;
    }
    rail.tabIndex = 0;
    rail.setAttribute("role", "group");
    rail.setAttribute(
      "aria-label",
      title + " filmstrip, " + frames.length + " frames",
    );
    rail.setAttribute("aria-describedby", "film-keys");
    const copy = () => {
      const twin = seq.cloneNode(true);
      twin.setAttribute("aria-hidden", "true");
      return twin;
    };
    track.append(copy(), seq, copy());
    return runFilm(rail, seq, frames.length, enlarge);
  }
  window.mountFrameStrip = mountFrameStrip;
})();
