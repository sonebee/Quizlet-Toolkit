// ==UserScript==
// @name         Quizlet Toolkit
// @namespace    https://github.com/sonebee/Quizlet-Toolkit
// @version      0.4.1
// @author       sonebee
// @license      MIT
// @description  Review personal practice questions against your own flashcards.
// @homepageURL  https://github.com/sonebee/Quizlet-Toolkit
// @downloadURL  none
// @updateURL    none
// @match        https://quizlet.com/*/test*
// @match        https://quizlet.com/*/flash-cards*
// @match        https://quizlet.com/*-flash-cards*
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/papaparse/papaparse.min.js
  var require_papaparse_min = __commonJS({
    "node_modules/papaparse/papaparse.min.js"(exports, module) {
      ((e, t) => {
        "function" == typeof define && define.amd ? define([], t) : "object" == typeof module && "undefined" != typeof exports ? module.exports = t() : e.Papa = t();
      })(exports, function r() {
        var n = "undefined" != typeof self ? self : "undefined" != typeof window ? window : void 0 !== n ? n : {};
        var s = !n.document && !!n.postMessage, a = n.IS_PAPA_WORKER || false, o = {}, h = 0, w = {};
        function q(e) {
          return 65279 === e.charCodeAt(0) ? e.slice(1) : e;
        }
        function u(e) {
          this._handle = null, this._finished = false, this._completed = false, this._halted = false, this._input = null, this._baseIndex = 0, this._partialLine = "", this._rowCount = 0, this._start = 0, this._nextChunk = null, this.isFirstChunk = true, this._completeResults = { data: [], errors: [], meta: {} }, function(e2) {
            var t = E(e2);
            t.chunkSize = parseInt(t.chunkSize), e2.step || e2.chunk || (t.chunkSize = null);
            this._handle = new i(t), (this._handle.streamer = this)._config = t;
          }.call(this, e), this.parseChunk = function(t, e2) {
            var i2 = parseInt(this._config.skipFirstNLines) || 0;
            if (this.isFirstChunk && 0 < i2) {
              let e3 = this._config.newline;
              e3 || (r2 = this._config.quoteChar || '"', e3 = this._handle.guessLineEndings(t, r2)), t = [...t.split(e3).slice(i2)].join(e3);
            }
            this.isFirstChunk && U(this._config.beforeFirstChunk) && void 0 !== (r2 = this._config.beforeFirstChunk(t)) && (t = r2), this.isFirstChunk = false, this._halted = false;
            var i2 = this._partialLine + t, r2 = (this._partialLine = "", this._handle.parse(i2, this._baseIndex, !this._finished));
            if (!this._handle.paused() && !this._handle.aborted()) {
              t = r2.meta.cursor, i2 = (this._finished || (this._partialLine = i2.substring(t - this._baseIndex), this._baseIndex = t), r2 && r2.data && (this._rowCount += r2.data.length), this._finished || this._config.preview && this._rowCount >= this._config.preview);
              if (a) n.postMessage({ results: r2, workerId: w.WORKER_ID, finished: i2 });
              else if (U(this._config.chunk) && !e2) {
                if (this._config.chunk(r2, this._handle), this._handle.paused() || this._handle.aborted()) return void (this._halted = true);
                this._completeResults = r2 = void 0;
              }
              return this._config.step || this._config.chunk || (this._completeResults.data = this._completeResults.data.concat(r2.data), this._completeResults.errors = this._completeResults.errors.concat(r2.errors), this._completeResults.meta = r2.meta), this._completed || !i2 || !U(this._config.complete) || r2 && r2.meta.aborted || (this._config.complete(this._completeResults, this._input), this._completed = true), i2 || r2 && r2.meta.paused || this._nextChunk(), r2;
            }
            this._halted = true;
          }, this._sendError = function(e2) {
            U(this._config.error) ? this._config.error(e2) : a && this._config.error && n.postMessage({ workerId: w.WORKER_ID, error: e2, finished: false });
          };
        }
        function d(e) {
          var r2;
          (e = e || {}).chunkSize || (e.chunkSize = w.RemoteChunkSize), u.call(this, e), this._nextChunk = s ? function() {
            this._readChunk(), this._chunkLoaded();
          } : function() {
            this._readChunk();
          }, this.stream = function(e2) {
            this._input = e2, this._nextChunk();
          }, this._readChunk = function() {
            if (this._finished) this._chunkLoaded();
            else {
              if (r2 = new XMLHttpRequest(), this._config.withCredentials && (r2.withCredentials = this._config.withCredentials), s || (r2.onload = m(this._chunkLoaded, this), r2.onerror = m(this._chunkError, this)), r2.ontimeout = m(this._chunkTimeout, this), r2.open(this._config.downloadRequestBody ? "POST" : "GET", this._input, !s), this._config.downloadTimeout && !s && (r2.timeout = this._config.downloadTimeout), this._config.downloadRequestHeaders) {
                var e2, t = this._config.downloadRequestHeaders;
                for (e2 in t) r2.setRequestHeader(e2, t[e2]);
              }
              var i2;
              this._config.chunkSize && (i2 = this._start + this._config.chunkSize - 1, r2.setRequestHeader("Range", "bytes=" + this._start + "-" + i2));
              try {
                r2.send(this._config.downloadRequestBody);
              } catch (e3) {
                this._chunkError(e3.message);
              }
              s && 0 === r2.status && this._chunkError();
            }
          }, this._chunkLoaded = function() {
            4 === r2.readyState && (r2.status < 200 || 400 <= r2.status ? this._chunkError() : (this._start += this._config.chunkSize || r2.responseText.length, this._finished = !this._config.chunkSize || this._start >= ((e2) => null !== (e2 = e2.getResponseHeader("Content-Range")) ? parseInt(e2.substring(e2.lastIndexOf("/") + 1)) : -1)(r2), this.parseChunk(r2.responseText)));
          }, this._chunkError = function(e2) {
            e2 = r2.statusText || e2;
            this._sendError(new Error(e2));
          }, this._chunkTimeout = function() {
            this._chunkError("Request timed out after " + this._config.downloadTimeout + "ms");
          };
        }
        function l(e) {
          (e = e || {}).chunkSize || (e.chunkSize = w.LocalChunkSize), u.call(this, e);
          var i2, r2, n2 = "undefined" != typeof FileReader;
          this.stream = function(e2) {
            this._input = e2, r2 = e2.slice || e2.webkitSlice || e2.mozSlice, n2 ? ((i2 = new FileReader()).onload = m(this._chunkLoaded, this), i2.onerror = m(this._chunkError, this)) : i2 = new FileReaderSync(), this._nextChunk();
          }, this._nextChunk = function() {
            this._finished || this._config.preview && !(this._rowCount < this._config.preview) || this._readChunk();
          }, this._readChunk = function() {
            var e2 = this._input, t = (this._config.chunkSize && (t = Math.min(this._start + this._config.chunkSize, this._input.size), e2 = r2.call(e2, this._start, t)), i2.readAsText(e2, this._config.encoding));
            n2 || this._chunkLoaded({ target: { result: t } });
          }, this._chunkLoaded = function(e2) {
            this._start += this._config.chunkSize, this._finished = !this._config.chunkSize || this._start >= this._input.size, this.parseChunk(e2.target.result);
          }, this._chunkError = function() {
            this._sendError(i2.error);
          };
        }
        function f(e) {
          var i2;
          u.call(this, e = e || {}), this.stream = function(e2) {
            return i2 = e2, this._nextChunk();
          }, this._nextChunk = function() {
            var e2, t;
            if (!this._finished) return e2 = this._config.chunkSize, i2 = e2 ? (t = i2.substring(0, e2), i2.substring(e2)) : (t = i2, ""), this._finished = !i2, this.parseChunk(t);
          };
        }
        function c(e) {
          u.call(this, e = e || {});
          var t = [], i2 = true, r2 = false;
          this.pause = function() {
            u.prototype.pause.apply(this, arguments), this._input.pause();
          }, this.resume = function() {
            u.prototype.resume.apply(this, arguments), this._input.resume();
          }, this.stream = function(e2) {
            this._input = e2, this._input.on("data", this._streamData), this._input.on("end", this._streamEnd), this._input.on("error", this._streamError);
          }, this._checkIsFinished = function() {
            r2 && 1 === t.length && (this._finished = true);
          }, this._nextChunk = function() {
            this._checkIsFinished(), t.length ? this.parseChunk(t.shift()) : i2 = true;
          }, this._streamData = m(function(e2) {
            try {
              t.push("string" == typeof e2 ? e2 : e2.toString(this._config.encoding)), i2 && (i2 = false, this._checkIsFinished(), this.parseChunk(t.shift()));
            } catch (e3) {
              this._streamError(e3);
            }
          }, this), this._streamError = m(function(e2) {
            this._streamCleanUp(), this._sendError(e2);
          }, this), this._streamEnd = m(function() {
            this._streamCleanUp(), r2 = true, this._streamData("");
          }, this), this._streamCleanUp = m(function() {
            this._input.removeListener("data", this._streamData), this._input.removeListener("end", this._streamEnd), this._input.removeListener("error", this._streamError);
          }, this);
        }
        function i(m2) {
          var n2, s2, a2, t, o2 = Math.pow(2, 53), h2 = -o2, u2 = /^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/, d2 = /^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/, i2 = this, r2 = 0, l2 = 0, f2 = false, e = false, c2 = [], p2 = { data: [], errors: [], meta: {} };
          function y(e2) {
            return "greedy" === m2.skipEmptyLines ? "" === e2.join("").trim() : 1 === e2.length && 0 === e2[0].length;
          }
          function _2() {
            if (p2 && a2 && (k("Delimiter", "UndetectableDelimiter", "Unable to auto-detect delimiting character; defaulted to '" + w.DefaultDelimiter + "'"), a2 = false), m2.skipEmptyLines && (p2.data = p2.data.filter(function(e3) {
              return !y(e3);
            })), g2()) {
              let t3 = function(e3) {
                c2.push(e3);
              };
              var t2 = t3;
              if (p2) if (Array.isArray(p2.data[0])) {
                for (var e2 = 0; g2() && e2 < p2.data.length; e2++) p2.data[e2].forEach(t3);
                p2.data.splice(0, 1);
              } else p2.data.forEach(t3);
            }
            function i3(e3, t3) {
              for (var i4 = m2.header ? {} : [], r4 = 0; r4 < e3.length; r4++) {
                var n3 = r4, s3 = e3[r4], s3 = ((e4, t4) => ((e5) => (m2.dynamicTypingFunction && void 0 === m2.dynamicTyping[e5] && (m2.dynamicTyping[e5] = m2.dynamicTypingFunction(e5)), true === (m2.dynamicTyping[e5] || m2.dynamicTyping)))(e4) ? "true" === t4 || "TRUE" === t4 || "false" !== t4 && "FALSE" !== t4 && (((e5) => {
                  if (u2.test(e5)) {
                    e5 = parseFloat(e5);
                    if (h2 < e5 && e5 < o2) return 1;
                  }
                })(t4) ? parseFloat(t4) : d2.test(t4) ? new Date(t4) : "" === t4 ? null : t4) : t4)(n3 = m2.header ? r4 >= c2.length ? "__parsed_extra" : c2[r4] : n3, s3 = m2.transform ? m2.transform(s3, n3) : s3);
                "__parsed_extra" === n3 ? (i4[n3] = i4[n3] || [], i4[n3].push(s3)) : i4[n3] = s3;
              }
              return m2.header && (r4 > c2.length ? k("FieldMismatch", "TooManyFields", "Too many fields: expected " + c2.length + " fields but parsed " + r4, l2 + t3) : r4 < c2.length && k("FieldMismatch", "TooFewFields", "Too few fields: expected " + c2.length + " fields but parsed " + r4, l2 + t3)), i4;
            }
            var r3;
            p2 && (m2.header || m2.dynamicTyping || m2.transform) && (r3 = 1, !p2.data.length || Array.isArray(p2.data[0]) ? (p2.data = p2.data.map(i3), r3 = p2.data.length) : p2.data = i3(p2.data, 0), m2.header && p2.meta && (p2.meta.fields = c2), l2 += r3);
          }
          function g2() {
            return m2.header && 0 === c2.length;
          }
          function k(e2, t2, i3, r3) {
            e2 = { type: e2, code: t2, message: i3 };
            void 0 !== r3 && (e2.row = r3), p2.errors.push(e2);
          }
          U(m2.step) && (t = m2.step, m2.step = function(e2) {
            p2 = e2, g2() ? _2() : (_2(), 0 !== p2.data.length && (r2 += e2.data.length, m2.preview && r2 > m2.preview ? s2.abort() : (p2.data = p2.data[0], t(p2, i2))));
          }), this.parse = function(e2, t2, i3) {
            var r3 = m2.quoteChar || '"', r3 = (m2.newline || (m2.newline = this.guessLineEndings(e2, r3)), a2 = false, m2.delimiter ? U(m2.delimiter) && (m2.delimiter = m2.delimiter(e2), p2.meta.delimiter = m2.delimiter) : ((r3 = ((e3, t3, i4, r4, n3) => {
              var s3, a3, o3, h3;
              n3 = n3 || [",", "	", "|", ";", w.RECORD_SEP, w.UNIT_SEP];
              for (var u3 = 0; u3 < n3.length; u3++) {
                for (var d3, l3 = n3[u3], f3 = 0, c3 = 0, p3 = 0, _3 = (o3 = void 0, new b({ comments: r4, delimiter: l3, newline: t3, preview: 10 }).parse(e3)), g3 = 0; g3 < _3.data.length; g3++) i4 && y(_3.data[g3]) ? p3++ : (d3 = _3.data[g3].length, c3 += d3, void 0 === o3 ? o3 = d3 : 0 < d3 && (f3 += Math.abs(d3 - o3), o3 = d3));
                0 < _3.data.length && (c3 /= _3.data.length - p3), 1.99 < c3 && (void 0 === a3 || f3 < a3 || f3 === a3 && h3 < c3) && (a3 = f3, s3 = l3, h3 = c3);
              }
              return { successful: !!(m2.delimiter = s3), bestDelimiter: s3 };
            })(e2, m2.newline, m2.skipEmptyLines, m2.comments, m2.delimitersToGuess)).successful ? m2.delimiter = r3.bestDelimiter : (a2 = true, m2.delimiter = w.DefaultDelimiter), p2.meta.delimiter = m2.delimiter), E(m2));
            return r3.header = g2(), m2.preview && m2.header && r3.preview++, n2 = e2, s2 = new b(r3), p2 = s2.parse(n2, t2, i3), _2(), f2 ? { meta: { paused: true } } : p2 || { meta: { paused: false } };
          }, this.paused = function() {
            return f2;
          }, this.pause = function() {
            f2 = true, s2.abort(), n2 = U(m2.chunk) ? "" : n2.substring(s2.getCharIndex());
          }, this.resume = function() {
            i2.streamer._halted ? (f2 = false, i2.streamer.parseChunk(n2, true)) : setTimeout(i2.resume, 3);
          }, this.aborted = function() {
            return e;
          }, this.abort = function() {
            e = true, s2.abort(), p2.meta.aborted = true, U(m2.complete) && m2.complete(p2), n2 = "";
          }, this.guessLineEndings = function(e2, t2) {
            e2 = e2.substring(0, 1048576);
            var t2 = new RegExp(P(t2) + "([^]*?)" + P(t2), "gm"), i3 = (e2 = e2.replace(t2, "")).split("\r"), t2 = e2.split("\n"), e2 = 1 < t2.length && t2[0].length < i3[0].length;
            if (1 === i3.length || e2) return "\n";
            for (var r3 = 0, n3 = 0; n3 < i3.length; n3++) "\n" === i3[n3][0] && r3++;
            return r3 >= i3.length / 2 ? "\r\n" : "\r";
          };
        }
        function P(e) {
          return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        }
        function b(C) {
          var S = (C = C || {}).delimiter, O = C.newline, x = C.comments, T = C.step, I = C.preview, A = C.fastMode, D = null, L = false, F = null == C.quoteChar ? '"' : C.quoteChar, z = F;
          if (void 0 !== C.escapeChar && (z = C.escapeChar), ("string" != typeof S || -1 < w.BAD_DELIMITERS.indexOf(S)) && (S = ","), x === S) throw new Error("Comment character same as delimiter");
          true === x ? x = "#" : ("string" != typeof x || -1 < w.BAD_DELIMITERS.indexOf(x)) && (x = false), "\n" !== O && "\r" !== O && "\r\n" !== O && (O = "\n");
          var M = 0, j = false;
          this.parse = function(i2, t, r2) {
            if ("string" != typeof i2) throw new Error("Input must be a string");
            var n2 = i2.length, e = S.length, s2 = O.length, a2 = x.length, o2 = U(T), h2 = [], u2 = [], d2 = [], l2 = M = 0;
            if (!i2) return v();
            if (A || false !== A && -1 === i2.indexOf(F)) {
              for (var f2 = i2.split(O), c2 = 0; c2 < f2.length; c2++) {
                if (d2 = f2[c2], M += d2.length, c2 !== f2.length - 1) M += O.length;
                else if (r2) return v();
                if (!x || d2.substring(0, a2) !== x) {
                  if (o2) {
                    if (h2 = [], k(d2.split(S)), R(), j) return v();
                  } else k(d2.split(S));
                  if (I && I <= c2) return h2 = h2.slice(0, I), v(true);
                }
              }
              return v();
            }
            for (var p2 = i2.indexOf(S, M), _2 = i2.indexOf(O, M), g2 = new RegExp(P(z) + P(F), "g"), m2 = i2.indexOf(F, M); ; ) if (i2[M] === F) for (m2 = M, M++; ; ) {
              if (-1 === (m2 = i2.indexOf(F, m2 + 1))) return r2 || u2.push({ type: "Quotes", code: "MissingQuotes", message: "Quoted field unterminated", row: h2.length, index: M }), b2();
              if (m2 === n2 - 1) return b2(i2.substring(M, m2).replace(g2, F));
              if (F === z && i2[m2 + 1] === z) m2++;
              else if (F === z || 0 === m2 || i2[m2 - 1] !== z) {
                -1 !== p2 && p2 < m2 + 1 && (p2 = i2.indexOf(S, m2 + 1));
                var y = w2(-1 === (_2 = -1 !== _2 && _2 < m2 + 1 ? i2.indexOf(O, m2 + 1) : _2) ? p2 : Math.min(p2, _2));
                if (i2.substr(m2 + 1 + y, e) === S) {
                  d2.push(i2.substring(M, m2).replace(g2, F)), i2[M = m2 + 1 + y + e] !== F && (m2 = i2.indexOf(F, M)), -1 !== p2 && p2 < M && (p2 = i2.indexOf(S, M)), -1 !== _2 && _2 < M && (_2 = i2.indexOf(O, M));
                  break;
                }
                y = w2(_2);
                if (i2.substring(m2 + 1 + y, m2 + 1 + y + s2) === O) {
                  if (d2.push(i2.substring(M, m2).replace(g2, F)), E2(m2 + 1 + y + s2), -1 !== p2 && p2 < M && (p2 = i2.indexOf(S, M)), m2 = i2.indexOf(F, M), o2 && (R(), j)) return v();
                  if (I && h2.length >= I) return v(true);
                  break;
                }
                u2.push({ type: "Quotes", code: "InvalidQuotes", message: "Trailing quote on quoted field is malformed", row: h2.length, index: M }), m2++;
              }
            }
            else if (x && 0 === d2.length && i2.substring(M, M + a2) === x) {
              if (-1 === _2) return v();
              M = _2 + s2, _2 = i2.indexOf(O, M), -1 !== p2 && p2 < M && (p2 = i2.indexOf(S, M));
            } else if (-1 !== p2 && (p2 < _2 || -1 === _2)) d2.push(i2.substring(M, p2)), M = p2 + e, p2 = i2.indexOf(S, M);
            else {
              if (-1 === _2) break;
              if (d2.push(i2.substring(M, _2)), E2(_2 + s2), o2 && (R(), j)) return v();
              if (I && h2.length >= I) return v(true);
            }
            return b2();
            function k(e2) {
              h2.push(e2), l2 = M;
            }
            function w2(e2) {
              var t2 = 0;
              return t2 = -1 !== e2 && (e2 = i2.substring(m2 + 1, e2)) && "" === e2.trim() ? e2.length : t2;
            }
            function b2(e2) {
              return r2 || (void 0 === e2 && (e2 = i2.substring(M)), d2.push(e2), M = n2, k(d2), o2 && R()), v();
            }
            function E2(e2) {
              M = e2, k(d2), d2 = [], _2 = i2.indexOf(O, M);
            }
            function v(e2) {
              if (C.header && !t && h2.length && !L) {
                var s3 = h2[0], a3 = /* @__PURE__ */ Object.create(null), o3 = new Set(s3);
                let n3 = false;
                for (let r3 = 0; r3 < s3.length; r3++) {
                  let i3 = q(s3[r3]);
                  if (a3[i3 = U(C.transformHeader) ? C.transformHeader(i3, r3) : i3]) {
                    let e3, t2 = a3[i3];
                    for (; e3 = i3 + "_" + t2, t2++, o3.has(e3); ) ;
                    o3.add(e3), s3[r3] = e3, a3[i3]++, n3 = true, (D = null === D ? {} : D)[e3] = i3;
                  } else a3[i3] = 1, s3[r3] = i3;
                  o3.add(i3);
                }
                n3 && console.warn("Duplicate headers found and renamed."), L = true;
              }
              return { data: h2, errors: u2, meta: { delimiter: S, linebreak: O, aborted: j, truncated: !!e2, cursor: l2 + (t || 0), renamedHeaders: D } };
            }
            function R() {
              T(v()), h2 = [], u2 = [];
            }
          }, this.abort = function() {
            j = true;
          }, this.getCharIndex = function() {
            return M;
          };
        }
        function p(e) {
          var t = e.data, i2 = o[t.workerId], r2 = false;
          if (t.error) i2.userError(t.error, t.file);
          else if (t.results && t.results.data) {
            var n2 = { abort: function() {
              r2 = true, _(t.workerId, { data: [], errors: [], meta: { aborted: true } });
            }, pause: g, resume: g };
            if (U(i2.userStep)) {
              for (var s2 = 0; s2 < t.results.data.length && (i2.userStep({ data: t.results.data[s2], errors: t.results.errors, meta: t.results.meta }, n2), !r2); s2++) ;
              delete t.results;
            } else U(i2.userChunk) && (i2.userChunk(t.results, n2, t.file), delete t.results);
          }
          t.finished && !r2 && _(t.workerId, t.results);
        }
        function _(e, t) {
          var i2 = o[e];
          U(i2.userComplete) && i2.userComplete(t), i2.terminate(), delete o[e];
        }
        function g() {
          throw new Error("Not implemented.");
        }
        function E(e) {
          if ("object" != typeof e || null === e) return e;
          var t, i2 = Array.isArray(e) ? [] : {};
          for (t in e) i2[t] = E(e[t]);
          return i2;
        }
        function m(e, t) {
          return function() {
            e.apply(t, arguments);
          };
        }
        function U(e) {
          return "function" == typeof e;
        }
        return w.parse = function(e, t) {
          var i2 = (t = t || {}).dynamicTyping || false;
          U(i2) && (t.dynamicTypingFunction = i2, i2 = {});
          if (t.dynamicTyping = i2, t.transform = !!U(t.transform) && t.transform, void 0 !== t.downloadTimeout) {
            var i2 = parseInt(t.downloadTimeout);
            if (isNaN(i2)) throw new Error("Config downloadTimeout value (" + t.downloadTimeout + ") not parsable by parseInt(val).");
            t.downloadTimeout = i2;
          }
          if (!t.worker || !w.WORKERS_SUPPORTED) return i2 = null, w.NODE_STREAM_INPUT, "string" == typeof e ? (e = q(e), i2 = new (t.download ? d : f)(t)) : true === e.readable && U(e.read) && U(e.on) ? i2 = new c(t) : (n.File && e instanceof File || e instanceof Object) && (i2 = new l(t)), i2.stream(e);
          (i2 = (() => {
            var e2;
            return !!w.WORKERS_SUPPORTED && (e2 = (() => {
              var e3 = n.URL || n.webkitURL || null, t2 = r.toString();
              return w.BLOB_URL || (w.BLOB_URL = e3.createObjectURL(new Blob(["var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ", "(", t2, ")();"], { type: "text/javascript" })));
            })(), (e2 = new n.Worker(e2)).onmessage = p, e2.id = h++, o[e2.id] = e2);
          })()).userStep = t.step, i2.userChunk = t.chunk, i2.userComplete = t.complete, i2.userError = t.error, t.step = U(t.step), t.chunk = U(t.chunk), t.complete = U(t.complete), t.error = U(t.error), delete t.worker, i2.postMessage({ input: e, config: t, workerId: i2.id });
        }, w.unparse = function(e, t) {
          var s2 = false, g2 = true, m2 = ",", y = "\r\n", a2 = '"', o2 = a2 + a2, i2 = false, r2 = null, h2 = false, u2 = ((() => {
            if ("object" == typeof t) {
              if ("string" != typeof t.delimiter || w.BAD_DELIMITERS.filter(function(e2) {
                return -1 !== t.delimiter.indexOf(e2);
              }).length || (m2 = t.delimiter), "boolean" != typeof t.quotes && "function" != typeof t.quotes && !Array.isArray(t.quotes) || (s2 = t.quotes), "boolean" != typeof t.skipEmptyLines && "string" != typeof t.skipEmptyLines || (i2 = t.skipEmptyLines), "string" == typeof t.newline && (y = t.newline), "string" == typeof t.quoteChar && (a2 = t.quoteChar, o2 = a2 + a2), "boolean" == typeof t.header && (g2 = t.header), Array.isArray(t.columns)) {
                if (0 === t.columns.length) throw new Error("Option columns is empty");
                r2 = t.columns;
              }
              void 0 !== t.escapeChar && (o2 = t.escapeChar + a2), t.escapeFormulae instanceof RegExp ? h2 = t.escapeFormulae : "boolean" == typeof t.escapeFormulae && t.escapeFormulae && (h2 = /^[=+\-@\t\r].*$/);
            }
          })(), new RegExp(P(a2), "g"));
          "string" == typeof e && (e = JSON.parse(e));
          if (Array.isArray(e)) {
            if (!e.length) return n2(r2, e, i2);
            if (Array.isArray(e[0])) return n2(null, e, i2);
            if ("object" == typeof e[0]) return n2(r2 || Object.keys(e[0]), e, i2);
          } else if ("object" == typeof e) return "string" == typeof e.data && (e.data = JSON.parse(e.data)), Array.isArray(e.data) && (e.fields || (e.fields = e.meta && e.meta.fields || r2), e.fields || (e.fields = Array.isArray(e.data[0]) ? e.fields : "object" == typeof e.data[0] ? Object.keys(e.data[0]) : []), Array.isArray(e.data[0]) || "object" == typeof e.data[0] || (e.data = [e.data])), n2(e.fields || [], e.data || [], i2);
          throw new Error("Unable to serialize unrecognized input");
          function n2(e2, t2, i3) {
            var r3 = "", n3 = ("string" == typeof e2 && (e2 = JSON.parse(e2)), "string" == typeof t2 && (t2 = JSON.parse(t2)), Array.isArray(e2) && 0 < e2.length), s3 = !Array.isArray(t2[0]);
            if (n3 && g2) {
              for (var a3 = 0; a3 < e2.length; a3++) 0 < a3 && (r3 += m2), r3 += k(e2[a3], a3);
              0 < t2.length && (r3 += y);
            }
            for (var o3 = 0; o3 < t2.length; o3++) {
              var h3 = (n3 ? e2 : t2[o3]).length, u3 = false, d2 = n3 ? 0 === Object.keys(t2[o3]).length : 0 === t2[o3].length;
              if (i3 && !n3 && (u3 = "greedy" === i3 ? "" === t2[o3].join("").trim() : 1 === t2[o3].length && (null == t2[o3][0] || 0 === t2[o3][0].length)), "greedy" === i3 && n3) {
                for (var l2 = [], f2 = 0; f2 < h3; f2++) {
                  var c2 = s3 ? e2[f2] : f2;
                  l2.push(t2[o3][c2]);
                }
                u3 = "" === l2.join("").trim();
              }
              if (!u3) {
                for (var p2 = 0; p2 < h3; p2++) {
                  0 < p2 && !d2 && (r3 += m2);
                  var _2 = n3 && s3 ? e2[p2] : p2;
                  r3 += k(t2[o3][_2], p2);
                }
                o3 < t2.length - 1 && (!i3 || 0 < h3 && !d2) && (r3 += y);
              }
            }
            return r3;
          }
          function k(e2, t2) {
            var i3, r3, n3;
            return null == e2 ? "" : e2.constructor === Date ? isNaN(e2.getTime()) ? "" : e2.toISOString() : (n3 = false, i3 = e2.toString(), h2 && "number" != typeof e2 && "bigint" != typeof e2 && "boolean" != typeof e2 && h2.test(i3) && (e2 = i3 = "'" + i3, n3 = true), r3 = i3.replace(u2, o2), (n3 = n3 || true === s2 || "function" == typeof s2 && s2(e2, t2) || Array.isArray(s2) && s2[t2] || ((e3, t3) => {
              for (var i4 = 0; i4 < t3.length; i4++) if (-1 < e3.indexOf(t3[i4])) return true;
              return false;
            })(r3, w.BAD_DELIMITERS) || -1 < r3.indexOf(m2) || -1 < i3.indexOf(a2) || " " === r3.charAt(0) || " " === r3.charAt(r3.length - 1)) ? a2 + r3 + a2 : r3);
          }
        }, w.RECORD_SEP = String.fromCharCode(30), w.UNIT_SEP = String.fromCharCode(31), w.BYTE_ORDER_MARK = "\uFEFF", w.BAD_DELIMITERS = ["\r", "\n", '"', w.BYTE_ORDER_MARK], w.WORKERS_SUPPORTED = !s && !!n.Worker, w.NODE_STREAM_INPUT = 1, w.LocalChunkSize = 10485760, w.RemoteChunkSize = 5242880, w.DefaultDelimiter = ",", w.Parser = b, w.ParserHandle = i, w.NetworkStreamer = d, w.FileStreamer = l, w.StringStreamer = f, w.ReadableStreamStreamer = c, a && (n.onmessage = function(e) {
          e = e.data;
          void 0 === w.WORKER_ID && e && (w.WORKER_ID = e.workerId);
          "string" == typeof e.input ? n.postMessage({ workerId: w.WORKER_ID, results: w.parse(e.input, e.config), finished: true }) : (n.File && e.input instanceof File || e.input instanceof Object) && (e = w.parse(e.input, e.config)) && n.postMessage({ workerId: w.WORKER_ID, results: e, finished: true });
        }), (d.prototype = Object.create(u.prototype)).constructor = d, (l.prototype = Object.create(u.prototype)).constructor = l, (f.prototype = Object.create(f.prototype)).constructor = f, (c.prototype = Object.create(u.prototype)).constructor = c, w;
      });
    }
  });

  // src/panel.js
  var panel = `
<style>
:host{all:initial;position:fixed;right:14px;bottom:14px;z-index:2147483646;
  width:min(354px,calc(100vw - 28px));font:14px/1.45 system-ui,sans-serif;color:#20223d;color-scheme:light}
*{box-sizing:border-box}
[hidden]{display:none!important}
.shell{background:white;border-radius:20px;overflow:auto;max-height:calc(100dvh - 28px);
  box-shadow:0 14px 52px #15113730,0 2px 8px #15113710;border:1px solid #dfdff0}
summary{cursor:pointer;font-weight:650;list-style:none}
summary::-webkit-details-marker{display:none}
.shell>summary{display:flex;align-items:center;gap:10px;color:white;padding:14px 16px;
  background:linear-gradient(115deg,#232046,#413777);font-size:16px}
.brand{background:#cdc5ff;color:#27204d;display:grid;place-items:center;width:32px;height:32px;border-radius:10px}
summary::after{content:'+';margin-left:auto;font-size:18px}
details[open]>summary::after{content:'\u2212'}
main,#controls{display:grid;gap:10px}
main{padding:16px;grid-template-columns:minmax(0,1fr)}
label,summary,button,select{font-size:13px;font-weight:600}
button,input,select{font-family:inherit;color:inherit;min-width:0;max-width:100%}
button,input[type=url],select,input[type=number]{background:#fff;border:1px solid #d8daea;
  border-radius:10px;padding:9px 10px;min-height:38px}
input[type=url]{width:100%;margin-top:6px;font-size:14px;font-weight:400}
button,select{cursor:pointer}
button:hover:not(:disabled){background:#eeeaff;border-color:#9084ff}
button:disabled{opacity:.48;cursor:not-allowed}
#fetch,#start{background:#5942d7;color:white;border-color:transparent}
#fetch:hover,#start:hover:not(:disabled){background:#432eb9}
#stop{color:#a13147}
:focus-visible{outline:3px solid #9c95fe;outline-offset:2px}
.row,.local summary,.mode{display:flex;gap:7px;align-items:center}
.row button,.mode select{flex:1}
.local{color:#504b74}
.local input[type=file]{display:block;margin:6px 0}
.mode{border-top:1px solid #e6e5ef;padding-top:12px;gap:16px}
output,aside{padding:11px 12px;background:#f3f2fc;border-radius:12px;overflow-wrap:anywhere;
 white-space:pre-line;font-size:13px;color:#414064}
output[data-ready]{background:#e9f8f3;color:#16574a}
output[data-ready]::first-line{font-size:15px;font-weight:700}
aside{background:#fff4dc;color:#724816}
small{font-size:12px;color:#575b72}
progress{width:100%;accent-color:#5942d7;height:10px}
#delay{width:85px;float:right;min-height:30px;padding:5px 8px}
#controls{grid-template-columns:minmax(0,1fr)}
#controls label{line-height:30px}
#controls .row button{flex:auto;padding:7px 6px}
@media(max-width:420px){.shell{max-height:72dvh}}
@media(forced-colors:active){button{border:1px solid ButtonText}}
</style>
<details class="shell" open>
  <summary><span class="brand"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="6" y="5" width="15" height="16" rx="3"/><path d="M3 16V5q0-3 3-3h10M10 13l3 3 5-6"/></svg></span>Quizlet Toolkit</summary>
  <main>
    <label>Flashcard set<input type="url" placeholder="Paste a Quizlet set link" autocomplete="off"></label>
    <button id="fetch">Use this test\u2019s set</button>
    <button hidden id="live">Open the set in a new tab</button>
    <details class="local"><summary>Import a local file</summary>
      <label>TSV or CSV<input type="file" accept=".csv,.tsv,.txt"></label>
      <div class="row"><select aria-label="Delimiter"><option>Tab</option><option>Comma</option><option>Semicolon</option></select>
        <label><input type="checkbox"> Header row</label></div>
    </details>
    <output aria-live="polite">Choose a set to highlight matches. A temporary tab closes once all cards load.</output>
    <div class="row"><button id="scan">Scan again</button><button id="clear">Clear highlights</button></div>
    <label class="mode">Mode<select id="mode"><option value="highlight">Highlight Only</option><option value="auto">Auto Select</option></select></label>
    <section id="controls" hidden>
      <label>Delay between picks (ms)<input id="delay" type="number" required min="150" max="10000" value="500"></label>
      <small>Auto Select changes your practice answers. You control the last question, which may finish the test.</small>
      <div class="row"><button id="start" disabled>Start Auto Select</button><button id="pause" disabled>Pause</button><button id="stop" disabled>Stop</button></div>
      <progress max="1" value="0" aria-label="Questions processed"></progress>
      <small id="status" role="status">Scan a set to begin.</small>
    </section>
    <aside hidden id="long">Over 100 questions? Take 10\u201320 minutes to review your answers before submitting.</aside>
    <small>Personal practice only. You submit the test yourself.</small>
  </main>
</details>`;

  // src/extractor.js
  var import_papaparse = __toESM(require_papaparse_min(), 1);
  function importCards(text, delimiter = "	", header = false) {
    if (text.trimStart().startsWith("%PDF-")) {
      throw Error("This file is a PDF. Convert it to TSV first.");
    }
    if (!["	", ",", ";"].includes(delimiter)) throw Error("Invalid delimiter.");
    const { data, errors } = import_papaparse.default.parse(text.replace(/^\uFEFF/, ""), {
      delimiter,
      skipEmptyLines: true,
      dynamicTyping: false
    });
    if (errors.length) throw Error("Check the quotation marks in your file.");
    const rows = data.map((row, i) => {
      const fields = row.map((field) => field.trim());
      if (fields.length !== 2 || fields.some((value) => !value || value.includes("\uFFFD"))) {
        throw Error("Row " + (i + 1) + " needs exactly two nonempty UTF-8 fields.");
      }
      return fields;
    });
    if (header) rows.shift();
    if (!rows.length) throw Error("No cards found.");
    return rows;
  }

  // src/matcher.js
  function normalize(value) {
    if (typeof value !== "string") return "";
    return value.normalize("NFC").replace(/[‘’]/gu, "'").replace(/[“”]/gu, '"').replace(/[‐‑]/gu, "-").replace(/\s+/gu, " ").trim().toLowerCase();
  }
  function createMatcher(cards) {
    const index = /* @__PURE__ */ new Map();
    function add(key, value) {
      if (!key || !value) throw Error("Both sides of each card need text.");
      if (!index.has(key)) index.set(key, /* @__PURE__ */ new Set());
      index.get(key).add(value);
    }
    for (const [term, definition] of cards) {
      const a = normalize(term), b = normalize(definition);
      add(a, b);
      add(b, a);
    }
    return ({ prompt, options, unsupported }) => {
      const key = normalize(prompt);
      if (unsupported || !key || !Array.isArray(options) || options.length < 2 || options.some((option) => !normalize(option))) return { status: "unsupported" };
      const answers = index.get(key);
      if (!answers) return { status: "unmatched" };
      if (answers.size !== 1) return { status: "ambiguous" };
      const hits = [];
      options.forEach((value, i) => {
        if (answers.has(normalize(value))) hits.push(i);
      });
      if (hits.length === 1) return { status: "unique", index: hits[0] };
      return { status: hits.length ? "ambiguous" : "unmatched" };
    };
  }

  // src/dom-controller.js
  var articleSelector = 'article[aria-live="polite"]';
  var optionSelector = 'section[tabindex="0"]';
  var labelSelector = ".FormattedText[aria-label]";
  function readProgress(doc) {
    const counters = [...doc.querySelectorAll("section:not([tabindex])")].filter((node) => !node.closest('article,[hidden],[aria-hidden="true"]') && !node.querySelector("section")).map((node) => node.textContent.trim().match(/^(\d+)\s*\/\s*(\d+)$/)).filter((m) => m && Number(m[2]) > 0 && Number(m[1]) <= Number(m[2]));
    if (counters.length !== 1) return null;
    return { done: Number(counters[0][1]), total: Number(counters[0][2]) };
  }
  function readArticle(article) {
    const sections = [...article.querySelectorAll(optionSelector)];
    const prompts = [...article.querySelectorAll(labelSelector)].filter((node) => !node.closest(optionSelector));
    const options = sections.map((section) => {
      const nodes = section.querySelectorAll(labelSelector);
      return nodes.length === 1 ? nodes[0].getAttribute("aria-label") : null;
    });
    const hasUnsupportedMedia = [...article.querySelectorAll('video, audio, canvas, [role="img"], svg')].some((node) => !node.matches('img, button svg[data-testid="icon-audio"]'));
    const unsupported = prompts.length !== 1 || hasUnsupportedMedia || !prompts[0]?.getAttribute("aria-label")?.trim() || options.some((text) => !text?.trim()) || !!article.querySelector('article, [hidden], [aria-hidden="true"] .FormattedText') || !!article.querySelector('section[tabindex]:not([tabindex="0"]) .FormattedText') || sections.some((section) => section.querySelector("section"));
    return { sections, options, prompt: prompts[0]?.getAttribute("aria-label"), unsupported };
  }
  function review(doc, match, invalidate, maintain = false) {
    const articles = [...doc.querySelectorAll(articleSelector)];
    if (!articles.length) throw Error("No supported questions found on this page.");
    const counts = { total: articles.length, unique: 0, ambiguous: 0, unmatched: 0, unsupported: 0 };
    let marked = [];
    const skipped = [];
    const results = [];
    for (const [i, article] of articles.entries()) {
      const question = readArticle(article);
      const result = match(question);
      counts[result.status]++;
      results.push(result.status);
      if (result.status === "unique") marked.push(question.sections[result.index]);
      else skipped.push(i + 1);
    }
    const style = doc.createElement("style");
    style.textContent = "[data-qtk-review] { background-color:#bbf7d0!important; outline:3px solid #15803d!important; }";
    doc.head.append(style);
    marked.forEach((node) => node.setAttribute("data-qtk-review", ""));
    const observer = new doc.defaultView.MutationObserver((records) => {
      const changed = records.some((record) => record.target.closest?.(articleSelector) || record.target.parentElement?.closest(articleSelector) || articles.includes(record.target) || [...record.addedNodes, ...record.removedNodes].some((node) => node.matches?.(articleSelector) || node.querySelector?.(articleSelector)));
      if (changed) {
        if (maintain) {
          const current2 = [...doc.querySelectorAll(articleSelector)];
          const next = [];
          const statuses = [];
          for (const [i, article] of current2.entries()) {
            const q = readArticle(article);
            const result = match(q);
            if (result.status === "unique") next.push(q.sections[result.index]);
            statuses.push(result.status);
          }
          if (current2.length === counts.total && statuses.every((status, i) => status === results[i])) {
            const keep = new Set(next);
            for (const node of marked) if (!keep.has(node)) node.removeAttribute("data-qtk-review");
            for (const node of next) if (!node.hasAttribute("data-qtk-review")) node.setAttribute("data-qtk-review", "");
            marked = next;
            return;
          }
        }
        clear();
        invalidate();
      }
    });
    function clear() {
      observer.disconnect();
      style.remove();
      marked.forEach((node) => node.removeAttribute("data-qtk-review"));
    }
    observer.observe(doc.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ["aria-label", "aria-live", "tabindex", "hidden", "aria-hidden", "class", "role", "data-testid"]
    });
    return { counts, skipped, clear };
  }

  // src/auto-select.js
  var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  function selectedIndex(nodes) {
    if (!nodes.length) return -1;
    const flags = nodes.map((n) => n.getAttribute("aria-checked") ?? n.getAttribute("aria-selected"));
    if (flags.some((v) => v !== null)) {
      if (!flags.every((v) => v === "false" || v === "true") || flags.filter((v) => v === "true").length > 1) return null;
      return flags.indexOf("true");
    }
    const common = [...nodes[0].classList].filter((token) => nodes.every((n) => n.classList.contains(token)));
    if (!common.length) return null;
    const different = nodes.map((n) => n.classList.length > common.length);
    if (different.filter(Boolean).length > 1) return null;
    return different.indexOf(true);
  }
  function snapshot(doc) {
    const articles = [...doc.querySelectorAll(articleSelector)];
    const counter = readProgress(doc);
    if (!counter || counter.total !== articles.length) return null;
    const { done } = counter;
    const rows = articles.map((article) => {
      const nodes = [...article.querySelectorAll(optionSelector)];
      return { article, nodes, selected: selectedIndex(nodes) };
    });
    if (rows.some((r) => r.selected === null) || rows.filter((r) => r.selected >= 0).length !== done) return null;
    return { rows, done };
  }
  function signature(article) {
    const q = readArticle(article);
    return JSON.stringify([q.prompt, q.options.sort(), q.unsupported]);
  }
  function autoSelect(doc, match, update, { delay = 500, timeout = 2e3, sleep = wait } = {}) {
    const startURL = doc.location.href;
    const state = { phase: "running", selected: 0, skipped: 0, failed: 0, total: 0, message: "" };
    const emit = () => update({ ...state });
    const active = () => ["running", "paused"].includes(state.phase);
    function finish(message) {
      state.phase = "stopped";
      state.message = message;
      emit();
    }
    const blocked = () => doc.location.href !== startURL || doc.visibilityState === "hidden" || doc.querySelector('[role="dialog"],dialog[open]');
    async function run() {
      const initial = snapshot(doc);
      if (!initial || blocked()) return finish("Could not verify the answer count. Keep the test visible and check your selections.");
      const keys = initial.rows.map((r) => signature(r.article));
      state.total = keys.length;
      emit();
      let pending = false;
      try {
        for (let i = 0; i < keys.length; i++) {
          while (state.phase === "paused") await sleep(60);
          if (!active()) return;
          const page = snapshot(doc);
          if (!page || blocked() || page.rows.length !== keys.length || signature(page.rows[i].article) !== keys[i]) return finish("Test or counter changed. Scan again.");
          const { article, selected } = page.rows[i];
          const q = readArticle(article);
          const result = match(q);
          if (selected >= 0 || result.status !== "unique" || i === keys.length - 1 || page.done >= keys.length - 1) {
            state.skipped++;
            emit();
            continue;
          }
          const target = q.sections[result.index];
          if (!target?.isConnected || target.closest('[hidden],[inert],[aria-disabled="true"]') || target.querySelector('button,a,input,[type="submit"]') || !target.hasAttribute("data-qtk-review")) return finish("Could not verify the highlighted option.");
          const answer = q.options[result.index];
          pending = true;
          target.click();
          for (let elapsed = 0; elapsed < timeout; elapsed += 50) {
            await sleep(50);
            const after = snapshot(doc);
            if (!after || after.rows.length !== keys.length || after.done !== page.done + 1) continue;
            const row = after.rows[i];
            if (row.selected < 0 || signature(row.article) !== keys[i]) continue;
            const fresh = readArticle(row.article);
            if (fresh.options[row.selected] !== answer || match(fresh).index !== row.selected) break;
            pending = false;
            state.selected++;
            break;
          }
          if (pending) throw Error("Selection not confirmed. Stopped for review.");
          emit();
          if (!active()) return;
          await sleep(Math.min(1e4, Math.max(150, Number(delay) || 500)));
        }
        finish("Finished. Review the remaining questions yourself.");
      } catch (error) {
        if (pending) state.failed++;
        finish(error.message);
      }
    }
    return {
      pause() {
        if (state.phase === "running") {
          state.phase = "paused";
          emit();
        }
      },
      resume() {
        if (state.phase === "paused") {
          state.phase = "running";
          emit();
        }
      },
      stop() {
        if (active()) finish("Stopped.");
      },
      finished: Promise.resolve().then(run)
    };
  }

  // src/set-source.js
  function setURL(value, expected) {
    let url;
    try {
      url = new URL(value.trim());
    } catch {
      throw Error("Paste an HTTPS Quizlet set link.");
    }
    const match = url.pathname.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(\d+)(?:\/(?:[^/]*-)?flash-cards)?\/?$/i);
    if (!match || url.origin !== "https://quizlet.com" || url.username || url.password) {
      throw Error("This link does not point to a Quizlet set.");
    }
    if (match[1] !== expected) throw Error("The set ID must match the current test.");
    return url.origin + url.pathname;
  }
  function readSet(root) {
    const lists = root.querySelectorAll('[data-testid="terms-list"]');
    const list = lists[0];
    if (lists.length !== 1) throw Error("Could not identify a single card list.");
    const parent = list.parentElement;
    const heading = [...parent.children].filter((n) => n !== list).map((n) => n.textContent).join(" ");
    const count = heading.match(/\(\s*([\d.,\s]+)\s*\)/g);
    if (count?.length !== 1) throw Error("Could not verify the total card count.");
    const expected = Number(count[0].replace(/\D/g, ""));
    const rows = [...list.querySelectorAll(".SetPageTermsList-term")];
    if (!expected || rows.length !== expected) {
      throw Error("Loaded only " + rows.length + "/" + expected + " cards. Open the full set to continue.");
    }
    return rows.map((row, i) => {
      const sides = [...row.querySelectorAll('[data-testid="set-page-term-card-side"]')];
      const pair = sides.map((side) => {
        const labels = side.querySelectorAll(".TermText");
        if (labels.length !== 1) return "";
        const copy = labels[0].cloneNode(true);
        copy.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
        return copy.textContent.trim();
      });
      if (pair.length !== 2 || pair.some((v) => !v)) throw Error("Card " + (i + 1) + " needs text on both sides.");
      return pair;
    });
  }
  async function loadSet(value, expected, signal) {
    const url = setURL(value, expected);
    const response = await fetch(url, { mode: "same-origin", credentials: "same-origin", signal });
    if (!response.ok) throw Error("Could not load the set (HTTP " + response.status + ").");
    setURL(response.url, expected);
    const inert = document.createElement("template");
    inert.innerHTML = await response.text();
    return readSet(inert.content);
  }

  // src/ui.js
  var testPath = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(\d+)\/test\/?$/i;
  var current;
  function syncPage() {
    const id = location.pathname.match(testPath)?.[1];
    if (current && (current.id !== id || !current.host.isConnected)) {
      current.dispose();
      current = null;
    }
    if (id && !current && !document.querySelector("qtk-panel")) current = mount(id);
  }
  syncPage();
  window.addEventListener("popstate", syncPage);
  window.addEventListener("pageshow", syncPage);
  window.navigation?.addEventListener("currententrychange", syncPage);
  new MutationObserver(syncPage).observe(document.body, { childList: true, subtree: true });
  function mount(id) {
    const host = document.createElement("qtk-panel");
    const root = host.attachShadow({ mode: "closed" });
    root.innerHTML = panel;
    document.body.append(host);
    const get = (selector) => root.querySelector(selector);
    const link = get("[type=url]"), file = get("[type=file]"), header = get("[type=checkbox]");
    const load = get("#fetch"), live = get("#live"), scan = get("#scan"), remove = get("#clear");
    const visibility = document.createElement("style");
    visibility.textContent = 'body:has([role="dialog"]:not([hidden],[aria-hidden="true"]),dialog[open]) qtk-panel {display:none!important}';
    document.head.append(visibility);
    const delimiter = root.querySelector("select");
    const output = root.querySelector("output");
    const mode = get("#mode"), start = get("#start"), pause = get("#pause"), stop = get("#stop");
    const delay = get("#delay"), progress = get("progress"), status = get("#status");
    let task, paused = false, matcher;
    mode.onchange = () => {
      task?.stop();
      get("#controls").hidden = mode.value !== "auto";
    };
    start.onclick = () => {
      if (!session || start.disabled || mode.value !== "auto" || !delay.reportValidity()) return;
      const run = generation;
      start.disabled = true;
      task = autoSelect(document, matcher, (s) => {
        if (run !== generation) return;
        const running = s.phase !== "stopped";
        paused = s.phase === "paused";
        pause.textContent = paused ? "Resume" : "Pause";
        pause.disabled = stop.disabled = !running;
        delay.disabled = start.disabled = running;
        progress.max = s.total || 1;
        progress.value = s.selected + s.skipped + s.failed;
        status.textContent = "Selected " + s.selected + " \xB7 Skipped " + s.skipped + " \xB7 Failed " + s.failed + " \xB7 " + (s.message || (paused ? "Paused" : "Running"));
      }, { delay: delay.valueAsNumber });
    };
    pause.onclick = () => paused ? task?.resume() : task?.pause();
    stop.onclick = () => task?.stop();
    let generation = 0, session, controller, timer, cached, watch;
    function reset(message) {
      generation++;
      delete output.dataset.ready;
      get("#long").hidden = true;
      task?.stop();
      task = null;
      pause.disabled = start.disabled = stop.disabled = true;
      delay.disabled = false;
      progress.value = 0;
      status.textContent = "Scan a set to begin.";
      controller?.abort();
      watch?.disconnect();
      clearTimeout(timer);
      session?.clear();
      session = null;
      output.textContent = message;
    }
    function trackQuestions(sourceName, cards, run) {
      const requested = Number(new URLSearchParams(location.search).get("questionCount"));
      let expected, pending = false;
      const total = () => readProgress(document)?.total || (Number.isSafeInteger(requested) && requested > 0 ? requested : null);
      function schedule() {
        if (pending || run !== generation) return;
        pending = true;
        task?.stop();
        start.disabled = true;
        delete output.dataset.ready;
        output.textContent = "Questions changed. Refreshing matches\u2026";
        timer = setTimeout(refresh, 120);
      }
      function refresh() {
        if (run !== generation) return;
        pending = false;
        session?.clear();
        session = null;
        expected = total();
        if (!document.querySelector(articleSelector)) {
          output.textContent = "Waiting for Quizlet to display the questions\u2026";
          return;
        }
        session = review(document, matcher, schedule, true);
        const c = session.counts;
        const partial = expected && expected !== c.total;
        start.disabled = !!partial || !c.unique;
        status.textContent = partial ? "Waiting for the full test." : "Ready to start.";
        get("#long").hidden = Math.max(c.total, expected || 0) <= 100;
        if (!partial) output.dataset.ready = "";
        output.textContent = [
          partial ? "Only " + c.total + "/" + expected + " questions detected. Scan incomplete." : c.unique + "/" + c.total + " matches \xB7 " + (100 * c.unique / c.total).toFixed(1) + "% coverage",
          sourceName + " \xB7 " + cards.length + " cards",
          partial ? c.unique + "/" + c.total + " loaded questions matched. Scroll through the test. New questions are scanned automatically." : "",
          !partial && expected && expected < cards.length ? "This test contains " + expected + " questions from the larger set." : "",
          "Ambiguous " + c.ambiguous + " \xB7 Unmatched " + c.unmatched + " \xB7 Unsupported " + c.unsupported,
          session.skipped.length ? "Review questions " + session.skipped.join(", ") : ""
        ].filter(Boolean).join("\n");
      }
      watch = new MutationObserver(() => {
        if (!pending && (expected !== total() || !session && document.querySelector(articleSelector))) schedule();
      });
      watch.observe(document.body, { childList: true, subtree: true, characterData: true });
      refresh();
    }
    file.onchange = () => {
      cached = null;
      link.value = "";
      live.hidden = true;
      delimiter.selectedIndex = /\.csv$/i.test(file.files[0]?.name) ? 1 : 0;
      return runScan();
    };
    header.onchange = delimiter.onchange = () => {
      cached = null;
      reset("File settings changed. Scan again.");
    };
    remove.onclick = () => reset("Highlights cleared.");
    scan.onclick = () => runScan(!cached && !!link.value);
    link.oninput = (event) => {
      reset("Checking the link\u2026");
      cached = null;
      live.hidden = true;
      file.value = "";
      if (link.value.trim() && event?.inputType === "insertFromPaste") return runScan(true);
      if (link.value.trim()) timer = setTimeout(() => runScan(true), 500);
      else reset("Paste a set link.");
    };
    load.onclick = () => {
      link.value = location.origin + "/" + id + "/";
      cached = null;
      return runScan(true);
    };
    live.onclick = () => runScan(true);
    async function runScan(rendered = false) {
      reset("Loading cards\u2026");
      const run = generation;
      live.hidden = true;
      try {
        let source = file.files[0];
        let cards = cached;
        if (link.value.trim()) {
          const url = setURL(link.value, id);
          source = { name: "Quizlet " + id };
          const tab = rendered && window.open(url, "_blank");
          if (tab) {
            tab.opener = null;
            for (let i = 0; i < 60; i++) {
              await new Promise((resolve) => setTimeout(resolve, 500));
              if (run !== generation) return;
              if (tab.closed) throw Error("The set tab closed before all cards loaded.");
              try {
                setURL(tab.location.href, id);
                cards = readSet(tab.document);
                tab.close();
                break;
              } catch (e) {
                if (i === 59) throw e;
              }
            }
          } else if (!cards) {
            controller = new AbortController();
            timer = setTimeout(() => controller?.abort(), 2e4);
            cards = await loadSet(url, id, controller.signal);
          }
        } else if (!cards) {
          if (!source) throw Error("Paste a set link or choose a local file.");
          cards = importCards(await source.text(), ["	", ",", ";"][delimiter.selectedIndex], header.checked);
        }
        if (run !== generation) return;
        clearTimeout(timer);
        cached = cards;
        matcher = createMatcher(cards);
        trackQuestions(source.name, cards, run);
      } catch (error) {
        if (run === generation) {
          reset(error.message);
          try {
            setURL(link.value, id);
            live.hidden = !!cached;
          } catch {
            live.hidden = true;
          }
        }
      }
    }
    return { id, host, dispose() {
      reset("");
      host.remove();
      visibility.remove();
    } };
  }
})();
/*! Bundled license information:

papaparse/papaparse.min.js:
  (* @license
  Papa Parse
  v5.7.1
  https://github.com/mholt/PapaParse
  License: MIT
  *)
*/
/*
MIT License

Copyright (c) 2026 sonebee

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
/*
The MIT License (MIT)

Copyright (c) 2015 Matthew Holt

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
