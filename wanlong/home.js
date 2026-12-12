(() => {
  "use strict";

  self.HemuToyStore = (() => {
    const _0x497130 = "hemu.toy.progress.v1";
    const _0x29722c = "hemu.v1.route-times";
    const _0xf6bf81 = "hemu.park.finishes";
    const _0x435e93 = "hemu.distance.";
    const _0x4e2bec = _0x168682 => /^(?:hemu\.(?:rider|character|outfit|entered|v1\.route-times|park\.finishes|best\.(?:speed|distance)|distance\.[\w-]{1,80})|cs\.(?:music|effectsVolume|time|weather|tilt|minimap|q\.pick|v\.[\w-]+)|coldsmoke\.(?:lang|daily|skied))$/.test(_0x168682);
    const _0x5cb892 = _0x94dacd => _0x94dacd !== null && typeof _0x94dacd == "object" && !Array.isArray(_0x94dacd);
    const _0x90edf0 = (_0x5b337b, _0x1e7f8a) => Object.prototype.hasOwnProperty.call(_0x5b337b, _0x1e7f8a);
    const _0x2850a1 = () => self.crypto?.randomUUID?.() || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
    const _0x191f0a = _0x1df776 => self.dispatchEvent(new Event(_0x1df776));
    const _0x43c11f = () => Object.create(null);
    const _0xa01171 = _0x39e86b => Number.isFinite(+_0x39e86b) && +_0x39e86b > 0 ? +_0x39e86b : 0;
    function _0x204821() {
      try {
        return self.localStorage;
      } catch {
        return null;
      }
    }
    let _0x53f4cd = _0x43c11f();
    let _0x30e606 = null;
    let _0x2c74a9 = !1;
    let _0x10215c;
    let _0xfefbe3;
    let _0x428b61;
    let _0x1cc43f = 0;
    let _0x58eb6c = 0;
    let _0x112a2e = "local";
    let _0x304dc1 = !1;
    let _0x3514c9 = !1;
    let _0x3add02;
    let _0x3b9531;
    try {
      _0x3b9531 = self.sessionStorage.getItem("hemu.toy.writer") || _0x2850a1();
      self.sessionStorage.setItem("hemu.toy.writer", _0x3b9531);
    } catch {
      _0x3b9531 = _0x2850a1();
    }
    const _0x39ffe7 = new Promise(_0x1f2d9d => {
      _0x3add02 = _0x1f2d9d;
    });
    function _0x44331b() {
      if (!_0x3514c9) {
        _0x3514c9 = true;
        _0x3add02();
      }
    }
    const _0xff111 = setTimeout(_0x44331b, 4000);
    function _0x2897d2(_0x5437df) {
      _0x112a2e = _0x5437df;
      _0x191f0a("hemu:toy-cloud-state");
    }
    function _0x16212e() {
      try {
        _0x204821()?.setItem(_0x497130, JSON.stringify({
          schema: 1,
          saveId: _0x30e606,
          fields: _0x53f4cd,
          dirty: _0x2c74a9
        }));
      } catch {}
    }
    function _0x359e40(_0x44c06b) {
      if (_0x5cb892(_0x44c06b)) {
        return Object.entries(_0x44c06b).every(([_0x3a5927, _0x23a8ed]) => _0x4e2bec(_0x3a5927) && _0x5cb892(_0x23a8ed) && (typeof _0x23a8ed.value == "string" || _0x23a8ed.value === null) && Number.isSafeInteger(_0x23a8ed.time) && _0x23a8ed.time >= 0);
      } else {
        return false;
      }
    }
    function _0x151e13(_0x53514e, _0xed1244) {
      try {
        if (_0x53514e == null) {
          return _0xed1244;
        } else {
          return JSON.parse(_0x53514e);
        }
      } catch {
        return _0xed1244;
      }
    }
    function _0x6c5f10(_0x4c3fe1, _0x5e7f56) {
      const _0x5c13de = {
        ..._0x4c3fe1,
        ..._0x5e7f56
      };
      for (const _0x2f06bf of ["skied", "dist", "v", "air"]) {
        if (_0x90edf0(_0x4c3fe1, _0x2f06bf) || _0x90edf0(_0x5e7f56, _0x2f06bf)) {
          _0x5c13de[_0x2f06bf] = Math.max(_0xa01171(_0x4c3fe1[_0x2f06bf]), _0xa01171(_0x5e7f56[_0x2f06bf]));
        }
      }
      if (_0x90edf0(_0x4c3fe1, "v3") || _0x90edf0(_0x5e7f56, "v3")) {
        const _0x250091 = _0xa01171(_0x4c3fe1.v3) > _0xa01171(_0x5e7f56.v3) || _0x4c3fe1.v3 === _0x5e7f56.v3 && _0xa01171(_0x4c3fe1.t3) > 0 && (!_0xa01171(_0x5e7f56.t3) || _0x4c3fe1.t3 < _0x5e7f56.t3) ? _0x4c3fe1 : _0x5e7f56;
        _0x5c13de.v3 = _0x250091.v3;
        _0x5c13de.t3 = _0x250091.t3;
      }
      return _0x5c13de;
    }
    function _0x2c7095(_0x31633b, _0x256105, _0x3539ca) {
      const _0x791064 = _0x256105.value;
      const _0x390f05 = _0x3539ca.value;
      if (_0x31633b.startsWith(_0x435e93) || _0x31633b.startsWith("hemu.best.")) {
        return String(Math.max(_0xa01171(_0x791064), _0xa01171(_0x390f05)));
      }
      if (_0x31633b === _0x29722c) {
        const _0x414220 = _0x43c11f();
        for (const _0xdf6e7c of [_0x151e13(_0x791064, {}), _0x151e13(_0x390f05, {})]) {
          for (const [_0x57747c, _0x555612] of Object.entries(_0x5cb892(_0xdf6e7c) ? _0xdf6e7c : {})) {
            if (/^(?:\d+|taiga-twin:L[46])$/.test(_0x57747c) && Number.isFinite(_0x555612) && _0x555612 > 0 && (!_0x414220[_0x57747c] || _0x555612 < _0x414220[_0x57747c])) {
              _0x414220[_0x57747c] = _0x555612;
            }
          }
        }
        return JSON.stringify(_0x414220);
      }
      if (_0x31633b === _0xf6bf81) {
        const _0x5d42a2 = new Map();
        for (const _0x3c1bb5 of [_0x151e13(_0x791064, []), _0x151e13(_0x390f05, [])]) {
          const _0xfcb2e7 = new Map();
          for (const _0xa05897 of Array.isArray(_0x3c1bb5) ? _0x3c1bb5 : []) {
            if (!_0xa05897 || typeof _0xa05897.route != "string" || !Number.isInteger(_0xa05897.score) || _0xa05897.score < 0 || _0xa05897.score > 100 || !Number.isFinite(_0xa05897.seconds) || _0xa05897.seconds < 0) {
              continue;
            }
            const _0xf55da4 = JSON.stringify([_0xa05897.route, _0xa05897.score, _0xa05897.seconds]);
            const _0xaf4f1d = (_0xfcb2e7.get(_0xf55da4) || 0) + 1;
            _0xfcb2e7.set(_0xf55da4, _0xaf4f1d);
            _0x5d42a2.set(_0xf55da4 + _0xaf4f1d, {
              route: _0xa05897.route,
              score: _0xa05897.score,
              seconds: _0xa05897.seconds
            });
          }
        }
        return JSON.stringify([..._0x5d42a2.values()].sort((_0x5f110a, _0x55828f) => _0x55828f.score - _0x5f110a.score || _0x5f110a.seconds - _0x55828f.seconds || _0x5f110a.route.localeCompare(_0x55828f.route)).slice(0, 10));
      }
      if (_0x31633b === "coldsmoke.skied") {
        const _0x19acb2 = _0x43c11f();
        for (const _0x41f6f8 of [_0x151e13(_0x791064, {}), _0x151e13(_0x390f05, {})]) {
          for (const [_0x4d04d3, _0x1f9b48] of Object.entries(_0x5cb892(_0x41f6f8) ? _0x41f6f8 : {})) {
            if (/^[a-zA-Z0-9_-]+$/.test(_0x4d04d3) && _0x5cb892(_0x1f9b48)) {
              _0x19acb2[_0x4d04d3] = _0x6c5f10(_0x19acb2[_0x4d04d3] || {}, _0x1f9b48);
            }
          }
        }
        return JSON.stringify(_0x19acb2);
      }
      if (_0x31633b === "coldsmoke.daily") {
        const _0xa492e4 = _0x151e13(_0x791064, null);
        const _0xea0e25 = _0x151e13(_0x390f05, null);
        if (_0xa492e4 && _0xea0e25 && _0xa492e4.d === _0xea0e25.d && _0xa492e4.seed === _0xea0e25.seed) {
          return JSON.stringify(_0x6c5f10(_0xa492e4, _0xea0e25));
        }
        if (_0xa492e4?.d && _0xea0e25?.d && _0xa492e4.d > _0xea0e25.d) {
          return _0x791064;
        }
      }
      return _0x390f05;
    }
    function _0x167747(_0x2b3e85, _0x33bb50) {
      let _0x424a1a = !1;
      for (const [_0x2e6e71, _0x5a612d] of Object.entries(_0x33bb50)) {
        const _0x4c6b8a = _0x2b3e85[_0x2e6e71];
        if (_0x4c6b8a && _0x4c6b8a.time === _0x5a612d.time && _0x4c6b8a.value === _0x5a612d.value) {
          continue;
        }
        let _0x48d811 = _0x5a612d;
        if (_0x4c6b8a) {
          const _0x4aa82d = _0x5a612d.time > _0x4c6b8a.time || _0x5a612d.time === _0x4c6b8a.time && String(_0x5a612d.value) >= String(_0x4c6b8a.value);
          const [_0x5c1040, _0x424095] = _0x4aa82d ? [_0x4c6b8a, _0x5a612d] : [_0x5a612d, _0x4c6b8a];
          _0x48d811 = {
            time: _0x424095.time,
            value: _0x2c7095(_0x2e6e71, _0x5c1040, _0x424095)
          };
        }
        if (!_0x4c6b8a || _0x4c6b8a.value !== _0x48d811.value || _0x4c6b8a.time !== _0x48d811.time) {
          _0x2b3e85[_0x2e6e71] = _0x48d811;
          _0x424a1a = true;
        }
      }
      return _0x424a1a;
    }
    function _0x6e6032(_0x410132, _0x424c7b) {
      try {
        if (_0x424c7b === null) {
          _0x204821()?.removeItem(_0x410132);
        } else {
          _0x204821()?.setItem(_0x410132, _0x424c7b);
        }
      } catch {}
    }
    function _0x5dbb54() {
      const _0x11d179 = _0x204821();
      if (_0x11d179) {
        try {
          const _0x1bc6cc = _0x151e13(_0x11d179.getItem(_0x497130), null);
          if (_0x1bc6cc?.schema === 1 && _0x359e40(_0x1bc6cc.fields)) {
            _0x53f4cd = Object.assign(_0x43c11f(), _0x1bc6cc.fields);
            _0x30e606 = _0x1bc6cc.saveId || null;
            _0x2c74a9 = !!_0x1bc6cc.dirty;
            return;
          }
          for (let _0x1a2c8e = 0; _0x1a2c8e < _0x11d179.length; _0x1a2c8e++) {
            const _0x2749f5 = _0x11d179.key(_0x1a2c8e);
            if (_0x2749f5 && _0x4e2bec(_0x2749f5)) {
              _0x53f4cd[_0x2749f5] = {
                value: _0x11d179.getItem(_0x2749f5),
                time: 0
              };
            }
          }
          _0x2c74a9 = !!Object.keys(_0x53f4cd).length;
          if (_0x2c74a9) {
            _0x16212e();
          }
        } catch {}
      }
    }
    _0x5dbb54();
    function _0x5a9711(_0x32c33f) {
      if (_0x4e2bec(_0x32c33f)) {
        return _0x53f4cd[_0x32c33f]?.value ?? null;
      }
      try {
        return _0x204821()?.getItem(_0x32c33f) ?? null;
      } catch {
        return null;
      }
    }
    function _0x5100ac(_0x23ff9c, _0x45bad1) {
      if (!_0x4e2bec(_0x23ff9c)) {
        _0x6e6032(_0x23ff9c, _0x45bad1);
        return;
      }
      if (_0x5a9711(_0x23ff9c) === _0x45bad1) {
        return;
      }
      const _0x873ff = Math.max(Date.now(), (_0x53f4cd[_0x23ff9c]?.time || 0) + 1);
      _0x167747(_0x53f4cd, {
        [_0x23ff9c]: {
          time: _0x873ff,
          value: _0x45bad1
        }
      });
      _0x2c74a9 = !0;
      _0x58eb6c++;
      _0x16212e();
      _0x6e6032(_0x23ff9c, _0x53f4cd[_0x23ff9c].value);
      if (_0x112a2e !== "choice") {
        _0x2897d2("pending");
      }
      if (!_0x23ff9c.startsWith(_0x435e93) && _0x23ff9c !== "hemu.best.speed" && (!_0x23ff9c.startsWith("coldsmoke.") || _0x23ff9c === "coldsmoke.lang")) {
        _0x1b2233();
      }
    }
    function _0x1b2233() {
      clearTimeout(_0x428b61);
      if (_0x10215c && _0x112a2e !== "choice") {
        _0x428b61 = setTimeout(() => {
          _0x25a1ca().catch(() => {});
        }, Math.max(1800, _0x1cc43f - Date.now()));
      }
    }
    function _0x314807(_0x570a69) {
      return _0x5cb892(_0x570a69) && _0x570a69.schema === 1 && typeof _0x570a69.saveId == "string" && /^[a-zA-Z0-9-]{1,80}$/.test(_0x570a69.saveId) && _0x359e40(_0x570a69.fields);
    }
    function _0x40ebb3(_0x5746cf) {
      const _0xe65b2c = {
        ..._0x53f4cd
      };
      if (_0x167747(_0x53f4cd, _0x5746cf)) {
        for (const [_0x2707f6, _0x161dbd] of Object.entries(_0x53f4cd)) {
          if (_0xe65b2c[_0x2707f6]?.value !== _0x161dbd.value) {
            _0x6e6032(_0x2707f6, _0x161dbd.value);
            if (_0x3514c9) {
              _0x304dc1 = true;
            }
          }
        }
        _0x16212e();
        _0x191f0a("hemu:toy-progress");
      }
    }
    async function _0x2e736b(_0x1ec397) {
      for (let _0x133ac4 = 0; _0x133ac4 < 3; _0x133ac4++) {
        const _0x8d5fd7 = await _0x10215c.read();
        if (_0x8d5fd7 !== null && (!_0x8d5fd7 || typeof _0x8d5fd7.revision != "string" || !_0x314807(_0x8d5fd7.value))) {
          throw new Error("Unrecognized cloud save");
        }
        const _0xc18d8e = _0x8d5fd7?.value.saveId || null;
        if (_0x30e606 && _0x30e606 !== _0xc18d8e) {
          if (!_0x1ec397) {
            _0x2897d2("choice");
            return;
          }
          const _0xcf245f = _0x204821();
          if (!_0xcf245f) {
            throw new Error("Local backup unavailable");
          }
          _0xcf245f.setItem(_0x497130 + ".previous", JSON.stringify({
            schema: 1,
            saveId: _0x30e606,
            fields: _0x53f4cd
          }));
          if (_0x1ec397 === "cloud") {
            for (const _0x10db8e of Object.keys(_0x53f4cd)) {
              _0x6e6032(_0x10db8e, null);
            }
            _0x53f4cd = _0x43c11f();
            _0x2c74a9 = !1;
            _0x304dc1 = !0;
          }
          _0x30e606 = _0xc18d8e;
          _0x16212e();
        }
        if (_0x8d5fd7) {
          _0x30e606 = _0xc18d8e;
          _0x40ebb3(_0x8d5fd7.value.fields);
        }
        if (!_0x8d5fd7 && !Object.keys(_0x53f4cd).length) {
          _0x2c74a9 = !1;
          _0x16212e();
          _0x2897d2("synced");
          return;
        }
        const _0x3ce7d1 = Object.assign(_0x43c11f(), _0x8d5fd7?.value.fields);
        const _0x408f7c = _0x167747(_0x3ce7d1, _0x53f4cd);
        if (_0x8d5fd7 && !_0x408f7c) {
          _0x2c74a9 = !1;
          _0x16212e();
          _0x2897d2("synced");
          return;
        }
        const _0x2febbf = _0x58eb6c;
        const _0x392240 = {
          schema: 1,
          saveId: _0x30e606 || _0x2850a1(),
          fields: _0x3ce7d1
        };
        try {
          await _0x10215c.write(_0x392240, _0x8d5fd7?.revision ?? null);
        } catch (_0x3824fa) {
          if (_0x3824fa?.code === "conflict" && _0x133ac4 < 2) {
            continue;
          }
          throw _0x3824fa;
        }
        _0x30e606 = _0x392240.saveId;
        _0x2c74a9 = _0x58eb6c !== _0x2febbf;
        _0x16212e();
        _0x2897d2(_0x2c74a9 ? "pending" : "synced");
        if (_0x2c74a9) {
          _0x1b2233();
        }
        return;
      }
    }
    function _0x3774b4(_0x2a453b) {
      return _0xfefbe3 || (_0x10215c ? Date.now() < _0x1cc43f ? Promise.reject(new Error("Toy cloud rate limited")) : (clearTimeout(_0x428b61), _0x2897d2("syncing"), _0xfefbe3 = _0x2e736b(_0x2a453b).catch(_0x3b25dc => {
        if (+_0x3b25dc?.code == 307044) {
          _0x1cc43f = Date.now() + 60000;
        }
        _0x2897d2("offline");
        throw _0x3b25dc;
      }).finally(() => {
        _0xfefbe3 = null;
      }), _0xfefbe3) : (_0x2897d2("offline"), Promise.reject(new Error("Toy cloud unavailable"))));
    }
    function _0x25a1ca() {
      return _0xfefbe3 || (!_0x2c74a9 || _0x112a2e === "choice" ? Promise.resolve() : _0x3774b4());
    }
    function _0x21ff26(_0x33f584) {
      if (!_0x10215c) {
        try {
          _0x10215c = _0x33f584?.openCloud("hemu_progress");
        } catch {}
        _0x3774b4().catch(() => {}).finally(() => {
          clearTimeout(_0xff111);
          _0x44331b();
        });
      }
    }
    self.addEventListener("pagehide", () => _0x25a1ca().catch(() => {}));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        _0x25a1ca().catch(() => {});
      } else if (_0x10215c && _0x112a2e !== "choice") {
        _0x3774b4().catch(() => {});
      }
    });
    self.addEventListener("online", () => {
      if (_0x10215c && _0x112a2e !== "choice") {
        _0x3774b4().catch(() => {});
      }
    });
    self.addEventListener("storage", _0x4bdf47 => {
      if (_0x4bdf47.key !== _0x497130 || !_0x4bdf47.newValue) {
        return;
      }
      const _0x237846 = _0x151e13(_0x4bdf47.newValue, null);
      if (_0x237846?.schema === 1 && _0x237846.saveId === _0x30e606 && _0x359e40(_0x237846.fields) && _0x167747(_0x53f4cd, _0x237846.fields)) {
        _0x2c74a9 = _0x2c74a9 || !!_0x237846.dirty;
        _0x58eb6c++;
        _0x191f0a("hemu:toy-progress");
      }
    });
    return Object.freeze({
      ready: _0x39ffe7,
      connect: _0x21ff26,
      getItem: _0x5a9711,
      setItem(_0x29d687, _0x482018) {
        _0x5100ac(_0x29d687, String(_0x482018));
      },
      removeItem(_0x320047) {
        _0x5100ac(_0x320047, null);
      },
      get status() {
        return _0x112a2e;
      },
      get reloadSuggested() {
        return _0x304dc1;
      },
      flush: _0x25a1ca,
      refresh: () => _0x3774b4(),
      chooseCloud: () => _0x3774b4("cloud"),
      chooseMerge: () => _0x3774b4("merge"),
      addSkiedDistance(_0x4cf382) {
        if (Number.isFinite(_0x4cf382) && _0x4cf382 > 0) {
          const _0x124742 = _0x435e93 + _0x3b9531;
          _0x5100ac(_0x124742, String(_0xa01171(_0x5a9711(_0x124742)) + _0x4cf382));
        }
      },
      totalSkiedDistance() {
        let _0x21d095 = _0xa01171(_0x5a9711("hemu.best.distance"));
        for (const [_0x317958, _0x302919] of Object.entries(_0x53f4cd)) {
          if (_0x317958.startsWith(_0x435e93)) {
            _0x21d095 += _0xa01171(_0x302919.value);
          }
        }
        return _0x21d095;
      }
    });
  })();
  const _0x2a155f = self.HemuToyStore;
  self.HemuToyAccess = (() => {
    const _0x2c8de5 = {
      follow: ["雪板和滑手切换", "board and rider selection", "关注本 Toy 的 UP 主", "Follow the Toy creator"],
      like: ["W1 野卡峡道", "the W1 Yekaxia trails", "点赞本作视频", "Like the game video"],
      favorite: ["L 系列野雪道与泰加林双线", "the L backcountry trails and Taiga Twin Lines", "收藏本作视频", "Favorite the game video"],
      coin: ["跳台区", "the jump park", "给本作视频投币", "Give the game video a coin"]
    };
    let _0x54305e = null;
    let _0x2b7fcd = null;
    let _0x11ad2f = null;
    const _0x393698 = _0x1d7c7b => true; // MOD: unlock all gear / riders / trails
    function _0x17571b(_0x24d4e2, _0x199c6e = !1) {
      const _0xa7f875 = _0x2c8de5[_0x24d4e2];
      if (_0xa7f875) {
        if (_0x24d4e2 !== "follow" && !self.WorkshopToyConfig?.bvid) {
          if (_0x199c6e) {
            return "The game video has not been linked yet. " + _0xa7f875[1] + " will be available once it is linked.";
          } else {
            return "本作视频尚未绑定，" + _0xa7f875[0] + "暂未开放。";
          }
        } else if (_0x199c6e) {
          return _0xa7f875[3] + ", then claim the stamp to unlock " + _0xa7f875[1] + ".";
        } else {
          return _0xa7f875[2] + "，再领取纪念章即可解锁" + _0xa7f875[0] + "。";
        }
      } else {
        return "";
      }
    }
    function _0xd0726f(_0x1943ed) {
      if (_0x393698(_0x1943ed)) {
        return !0;
      }
      if (_0x2b7fcd) {
        _0x2b7fcd(_0x1943ed);
      } else {
        _0x11ad2f = _0x1943ed;
        const _0x115dec = document.getElementById("toy-access-status");
        if (_0x115dec) {
          _0x115dec.textContent = _0x17571b(_0x1943ed, document.documentElement.lang === "en");
        }
      }
      return !1;
    }
    return Object.freeze({
      has: _0x393698,
      hint: _0x17571b,
      require: _0xd0726f,
      get ready() {
        return _0x54305e !== null;
      },
      routeAction(_0x1e606a) {
        if (_0x1e606a?.ref === "W1") {
          return "like";
        } else if (_0x1e606a?.id === "taiga-twin" || /^L\d+$/.test(_0x1e606a?.ref || "")) {
          return "favorite";
        } else {
          return null;
        }
      },
      sync(_0x39bb5d) {
        const _0x1dd3b5 = _0x39bb5d === null ? null : new Set(_0x39bb5d);
        if ((_0x54305e !== null || _0x1dd3b5 !== null) && (!_0x54305e || !_0x1dd3b5 || _0x54305e.size !== _0x1dd3b5.size || ![..._0x54305e].every(_0x1be47 => _0x1dd3b5.has(_0x1be47)))) {
          _0x54305e = _0x1dd3b5;
          self.dispatchEvent(new Event("hemu:toy-access"));
        }
      },
      onLocked(_0x251453) {
        _0x2b7fcd = _0x251453;
        if (_0x11ad2f) {
          const _0x2a8467 = _0x11ad2f;
          _0x11ad2f = null;
          if (!_0x393698(_0x2a8467)) {
            _0x2b7fcd(_0x2a8467);
          }
        }
      }
    });
  })();
  const _0x15f5fc = Math.PI;
  const _0x2ca6d0 = Math.PI * 2;
  const _0x1526a1 = (_0x307ab4, _0xe731df, _0x4e0384) => _0x307ab4 < _0xe731df ? _0xe731df : _0x307ab4 > _0x4e0384 ? _0x4e0384 : _0x307ab4;
  const _0x2f7b86 = _0x367caa => _0x367caa < 0 ? 0 : _0x367caa > 1 ? 1 : _0x367caa;
  const _0x245b27 = (_0x1047ea, _0x453bce, _0x3623c0) => _0x1047ea + (_0x453bce - _0x1047ea) * _0x3623c0;
  const _0x544a5d = (_0x5941c8, _0x14e884, _0x43c693) => {
    const _0xb867ff = _0x2f7b86((_0x43c693 - _0x5941c8) / (_0x14e884 - _0x5941c8));
    return _0xb867ff * _0xb867ff * (3 - _0xb867ff * 2);
  };
  const _0x4c1570 = (_0x208781, _0x121b6c, _0x553fb6) => {
    const _0x278acc = _0x2f7b86((_0x553fb6 - _0x208781) / (_0x121b6c - _0x208781));
    return _0x278acc * _0x278acc * _0x278acc * (_0x278acc * (_0x278acc * 6 - 15) + 10);
  };
  const _0x4bd29d = _0x5f271d => _0x5f271d - Math.floor(_0x5f271d);
  const _0x384c5d = (_0x25d31c, _0xb5c117, _0x1b2ae7, _0x21c349) => _0xb5c117 + (_0x25d31c - _0xb5c117) * Math.exp(-_0x1b2ae7 * _0x21c349);
  const _0xe1b3ed = _0x2a5889 => _0x2a5889 < 0 ? -1 : _0x2a5889 > 0 ? 1 : 0;
  function _0x25e438(_0x4fcbe7) {
    _0x4fcbe7 = _0x4fcbe7 >>> 0;
    _0x4fcbe7 ^= _0x4fcbe7 >>> 16;
    _0x4fcbe7 = Math.imul(_0x4fcbe7, 2146121005) >>> 0;
    _0x4fcbe7 ^= _0x4fcbe7 >>> 15;
    _0x4fcbe7 = Math.imul(_0x4fcbe7, 2221713035) >>> 0;
    _0x4fcbe7 ^= _0x4fcbe7 >>> 16;
    return _0x4fcbe7 >>> 0;
  }
  function _0x25d472(_0x1796a2, _0x32badf) {
    return _0x25e438((_0x1796a2 | 0) + Math.imul(_0x25e438(_0x32badf | 0), 2654435761) | 0);
  }
  function _0x2d8a6f(_0x186b1f, _0x3169bb, _0x16988f) {
    return _0x25e438((_0x186b1f | 0) + Math.imul(_0x25d472(_0x3169bb, _0x16988f), 2654435761) | 0);
  }
  const _0x3fe57c = 1 / 4294967296;
  const _0x1fe34a = _0x11ec0b => _0x25e438(_0x11ec0b) * _0x3fe57c;
  const _0x320b58 = (_0x1ba68f, _0x4a4328) => _0x25d472(_0x1ba68f, _0x4a4328) * _0x3fe57c;
  const _0x565fff = (_0x681c43, _0x3a3bdd, _0x4dfff6) => _0x2d8a6f(_0x681c43, _0x3a3bdd, _0x4dfff6) * _0x3fe57c;
  function _0x3f1ca0(_0x5f0e42) {
    let _0x4a1b88 = _0x5f0e42 >>> 0;
    return () => {
      _0x4a1b88 = _0x4a1b88 + 1831565813 >>> 0;
      let _0x4885f0 = _0x4a1b88;
      _0x4885f0 = Math.imul(_0x4885f0 ^ _0x4885f0 >>> 15, _0x4885f0 | 1);
      _0x4885f0 ^= _0x4885f0 + Math.imul(_0x4885f0 ^ _0x4885f0 >>> 7, _0x4885f0 | 61);
      return ((_0x4885f0 ^ _0x4885f0 >>> 14) >>> 0) / 4294967296;
    };
  }
  function _0x220023(_0x1f0a29, _0x3d7043 = 0) {
    const _0xd687b1 = Math.floor(_0x1f0a29);
    const _0x4d2e5b = _0x1f0a29 - _0xd687b1;
    const _0x9f5fbf = _0x4d2e5b * _0x4d2e5b * _0x4d2e5b * (_0x4d2e5b * (_0x4d2e5b * 6 - 15) + 10);
    return _0x245b27(_0x320b58(_0xd687b1, _0x3d7043), _0x320b58(_0xd687b1 + 1, _0x3d7043), _0x9f5fbf) * 2 - 1;
  }
  function _0x107a58(_0x2541d9, _0x5210ea, _0x4ba64b = 0) {
    const _0x133b2b = Math.floor(_0x2541d9);
    const _0x4d90dc = Math.floor(_0x5210ea);
    const _0x46f4da = _0x2541d9 - _0x133b2b;
    const _0x19d457 = _0x5210ea - _0x4d90dc;
    const _0x2becaa = _0x46f4da * _0x46f4da * _0x46f4da * (_0x46f4da * (_0x46f4da * 6 - 15) + 10);
    const _0x282157 = _0x19d457 * _0x19d457 * _0x19d457 * (_0x19d457 * (_0x19d457 * 6 - 15) + 10);
    const _0x1c350c = _0x565fff(_0x133b2b, _0x4d90dc, _0x4ba64b);
    const _0xacbaa6 = _0x565fff(_0x133b2b + 1, _0x4d90dc, _0x4ba64b);
    const _0x30b8ca = _0x565fff(_0x133b2b, _0x4d90dc + 1, _0x4ba64b);
    const _0x1a878b = _0x565fff(_0x133b2b + 1, _0x4d90dc + 1, _0x4ba64b);
    return _0x245b27(_0x245b27(_0x1c350c, _0xacbaa6, _0x2becaa), _0x245b27(_0x30b8ca, _0x1a878b, _0x2becaa), _0x282157) * 2 - 1;
  }
  function _0x1253ac(_0x105940, _0x1f878b, _0x129ce7, _0x16f334 = 0) {
    const _0x56d355 = Math.floor(_0x105940);
    const _0x1d187b = Math.floor(_0x1f878b);
    const _0x22ac16 = Math.floor(_0x129ce7);
    const _0x34759f = _0x105940 - _0x56d355;
    const _0x529cdc = _0x1f878b - _0x1d187b;
    const _0x2760b3 = _0x129ce7 - _0x22ac16;
    const _0x1fe463 = _0x34759f * _0x34759f * (3 - _0x34759f * 2);
    const _0x428d2e = _0x529cdc * _0x529cdc * (3 - _0x529cdc * 2);
    const _0x3795f2 = _0x2760b3 * _0x2760b3 * (3 - _0x2760b3 * 2);
    const _0x3b9aa3 = _0x16f334 * 7919;
    const _0x20b5df = (_0x52daf5, _0x57f9ea, _0x1268c7) => _0x565fff(_0x52daf5, _0x57f9ea, _0x1268c7 + _0x3b9aa3);
    const _0x382b6c = _0x245b27(_0x20b5df(_0x56d355, _0x1d187b, _0x22ac16), _0x20b5df(_0x56d355 + 1, _0x1d187b, _0x22ac16), _0x1fe463);
    const _0x30f750 = _0x245b27(_0x20b5df(_0x56d355, _0x1d187b + 1, _0x22ac16), _0x20b5df(_0x56d355 + 1, _0x1d187b + 1, _0x22ac16), _0x1fe463);
    const _0x232e94 = _0x245b27(_0x20b5df(_0x56d355, _0x1d187b, _0x22ac16 + 1), _0x20b5df(_0x56d355 + 1, _0x1d187b, _0x22ac16 + 1), _0x1fe463);
    const _0xbd833f = _0x245b27(_0x20b5df(_0x56d355, _0x1d187b + 1, _0x22ac16 + 1), _0x20b5df(_0x56d355 + 1, _0x1d187b + 1, _0x22ac16 + 1), _0x1fe463);
    return _0x245b27(_0x245b27(_0x382b6c, _0x30f750, _0x428d2e), _0x245b27(_0x232e94, _0xbd833f, _0x428d2e), _0x3795f2) * 2 - 1;
  }
  function _0xb8b0cd(_0x11353a, _0x1daa73, _0x7b5649, _0x86e0de = 0, _0x3c8aa8 = 2, _0x4f836f = 0.5) {
    let _0x2ca45e = 0.5;
    let _0x2876d9 = 0;
    let _0x2ec578 = 0;
    for (let _0x27e6dc = 0; _0x27e6dc < _0x7b5649; _0x27e6dc++) {
      _0x2876d9 += _0x2ca45e * _0x107a58(_0x11353a, _0x1daa73, _0x86e0de + _0x27e6dc * 131);
      _0x2ec578 += _0x2ca45e;
      _0x11353a *= _0x3c8aa8;
      _0x1daa73 *= _0x3c8aa8;
      _0x2ca45e *= _0x4f836f;
    }
    return _0x2876d9 / _0x2ec578;
  }
  function _0x34f3fd(_0x71c42a, _0xaf5b73, _0x138c9d, _0x58edc1, _0x36e1f6 = 0) {
    let _0x1409ab = 0.5;
    let _0x4794bd = 0;
    let _0x43a1f2 = 0;
    for (let _0x2f04c4 = 0; _0x2f04c4 < _0x58edc1; _0x2f04c4++) {
      _0x4794bd += _0x1409ab * _0x1253ac(_0x71c42a, _0xaf5b73, _0x138c9d, _0x36e1f6 + _0x2f04c4 * 17);
      _0x43a1f2 += _0x1409ab;
      _0x71c42a *= 2.03;
      _0xaf5b73 *= 2.03;
      _0x138c9d *= 2.03;
      _0x1409ab *= 0.5;
    }
    return _0x4794bd / _0x43a1f2;
  }
  const _0x2e80c9 = {
    add: (_0xceff32, _0x4ce6f8) => [_0xceff32[0] + _0x4ce6f8[0], _0xceff32[1] + _0x4ce6f8[1], _0xceff32[2] + _0x4ce6f8[2]],
    sub: (_0xed3f1b, _0x4e835e) => [_0xed3f1b[0] - _0x4e835e[0], _0xed3f1b[1] - _0x4e835e[1], _0xed3f1b[2] - _0x4e835e[2]],
    mul: (_0x1db460, _0x4e8d71) => [_0x1db460[0] * _0x4e8d71, _0x1db460[1] * _0x4e8d71, _0x1db460[2] * _0x4e8d71],
    dot: (_0x434084, _0x3ed17c) => _0x434084[0] * _0x3ed17c[0] + _0x434084[1] * _0x3ed17c[1] + _0x434084[2] * _0x3ed17c[2],
    cross: (_0x3bf4b4, _0x4ac62e) => [_0x3bf4b4[1] * _0x4ac62e[2] - _0x3bf4b4[2] * _0x4ac62e[1], _0x3bf4b4[2] * _0x4ac62e[0] - _0x3bf4b4[0] * _0x4ac62e[2], _0x3bf4b4[0] * _0x4ac62e[1] - _0x3bf4b4[1] * _0x4ac62e[0]],
    len: _0x1fe2fc => Math.hypot(_0x1fe2fc[0], _0x1fe2fc[1], _0x1fe2fc[2]),
    norm: _0x13546f => {
      const _0xc9885b = Math.hypot(_0x13546f[0], _0x13546f[1], _0x13546f[2]) || 1;
      return [_0x13546f[0] / _0xc9885b, _0x13546f[1] / _0xc9885b, _0x13546f[2] / _0xc9885b];
    },
    lerp: (_0x1e0cfe, _0x22bfe4, _0x399fa6) => [_0x1e0cfe[0] + (_0x22bfe4[0] - _0x1e0cfe[0]) * _0x399fa6, _0x1e0cfe[1] + (_0x22bfe4[1] - _0x1e0cfe[1]) * _0x399fa6, _0x1e0cfe[2] + (_0x22bfe4[2] - _0x1e0cfe[2]) * _0x399fa6],
    mad: (_0x2a3d56, _0x100364, _0x1e0749) => [_0x2a3d56[0] + _0x100364[0] * _0x1e0749, _0x2a3d56[1] + _0x100364[1] * _0x1e0749, _0x2a3d56[2] + _0x100364[2] * _0x1e0749]
  };
  const _0x49c043 = {
    ident: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul(_0x31c0e9, _0x4b3de3) {
      const _0xb283e1 = new Array(16);
      for (let _0xea1fea = 0; _0xea1fea < 4; _0xea1fea++) {
        for (let _0x1c83c5 = 0; _0x1c83c5 < 4; _0x1c83c5++) {
          _0xb283e1[_0xea1fea * 4 + _0x1c83c5] = _0x31c0e9[_0x1c83c5] * _0x4b3de3[_0xea1fea * 4] + _0x31c0e9[4 + _0x1c83c5] * _0x4b3de3[_0xea1fea * 4 + 1] + _0x31c0e9[8 + _0x1c83c5] * _0x4b3de3[_0xea1fea * 4 + 2] + _0x31c0e9[12 + _0x1c83c5] * _0x4b3de3[_0xea1fea * 4 + 3];
        }
      }
      return _0xb283e1;
    },
    perspective(_0x41cc78, _0x5be419, _0x523697, _0x2e36ef) {
      const _0x415f37 = 1 / Math.tan(_0x41cc78 / 2);
      const _0x2247ce = 1 / (_0x523697 - _0x2e36ef);
      return [_0x415f37 / _0x5be419, 0, 0, 0, 0, _0x415f37, 0, 0, 0, 0, _0x2e36ef * _0x2247ce, -1, 0, 0, _0x2e36ef * _0x523697 * _0x2247ce, 0];
    },
    ortho(_0x164237, _0x46cd97, _0x249401, _0x1c5d07, _0x53adc7, _0x2116bc) {
      return [2 / (_0x46cd97 - _0x164237), 0, 0, 0, 0, 2 / (_0x1c5d07 - _0x249401), 0, 0, 0, 0, 1 / (_0x53adc7 - _0x2116bc), 0, (_0x164237 + _0x46cd97) / (_0x164237 - _0x46cd97), (_0x1c5d07 + _0x249401) / (_0x249401 - _0x1c5d07), _0x53adc7 / (_0x53adc7 - _0x2116bc), 1];
    },
    lookAt(_0x5136d1, _0x3521ba, _0xa9ef5c) {
      const _0x601816 = _0x2e80c9.norm(_0x2e80c9.sub(_0x5136d1, _0x3521ba));
      const _0x54d827 = _0x2e80c9.norm(_0x2e80c9.cross(_0xa9ef5c, _0x601816));
      const _0x2e205f = _0x2e80c9.cross(_0x601816, _0x54d827);
      return [_0x54d827[0], _0x2e205f[0], _0x601816[0], 0, _0x54d827[1], _0x2e205f[1], _0x601816[1], 0, _0x54d827[2], _0x2e205f[2], _0x601816[2], 0, -_0x2e80c9.dot(_0x54d827, _0x5136d1), -_0x2e80c9.dot(_0x2e205f, _0x5136d1), -_0x2e80c9.dot(_0x601816, _0x5136d1), 1];
    },
    fromBasis(_0x47dc06, _0x37fb89, _0x449794, _0x1cbe1b) {
      return [_0x47dc06[0], _0x47dc06[1], _0x47dc06[2], 0, _0x37fb89[0], _0x37fb89[1], _0x37fb89[2], 0, _0x449794[0], _0x449794[1], _0x449794[2], 0, _0x1cbe1b[0], _0x1cbe1b[1], _0x1cbe1b[2], 1];
    },
    translate(_0x112d6c) {
      return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, _0x112d6c[0], _0x112d6c[1], _0x112d6c[2], 1];
    },
    scale(_0x26ef16) {
      return [_0x26ef16[0], 0, 0, 0, 0, _0x26ef16[1], 0, 0, 0, 0, _0x26ef16[2], 0, 0, 0, 0, 1];
    },
    rotX(_0x242b5a) {
      const _0x2ca8f5 = Math.cos(_0x242b5a);
      const _0x4a57fd = Math.sin(_0x242b5a);
      return [1, 0, 0, 0, 0, _0x2ca8f5, _0x4a57fd, 0, 0, -_0x4a57fd, _0x2ca8f5, 0, 0, 0, 0, 1];
    },
    rotY(_0x1db0db) {
      const _0x210b59 = Math.cos(_0x1db0db);
      const _0x4f8389 = Math.sin(_0x1db0db);
      return [_0x210b59, 0, -_0x4f8389, 0, 0, 1, 0, 0, _0x4f8389, 0, _0x210b59, 0, 0, 0, 0, 1];
    },
    rotZ(_0x27dd73) {
      const _0x5698da = Math.cos(_0x27dd73);
      const _0x33f871 = Math.sin(_0x27dd73);
      return [_0x5698da, _0x33f871, 0, 0, -_0x33f871, _0x5698da, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    },
    rotAxis(_0xf78b7e, _0x27d970) {
      const [_0x43f3b8, _0x2af7d5, _0xfa7f53] = _0x2e80c9.norm(_0xf78b7e);
      const _0x27bacb = Math.cos(_0x27d970);
      const _0x2e3a30 = Math.sin(_0x27d970);
      const _0x52d3f0 = 1 - _0x27bacb;
      return [_0x52d3f0 * _0x43f3b8 * _0x43f3b8 + _0x27bacb, _0x52d3f0 * _0x43f3b8 * _0x2af7d5 + _0x2e3a30 * _0xfa7f53, _0x52d3f0 * _0x43f3b8 * _0xfa7f53 - _0x2e3a30 * _0x2af7d5, 0, _0x52d3f0 * _0x43f3b8 * _0x2af7d5 - _0x2e3a30 * _0xfa7f53, _0x52d3f0 * _0x2af7d5 * _0x2af7d5 + _0x27bacb, _0x52d3f0 * _0x2af7d5 * _0xfa7f53 + _0x2e3a30 * _0x43f3b8, 0, _0x52d3f0 * _0x43f3b8 * _0xfa7f53 + _0x2e3a30 * _0x2af7d5, _0x52d3f0 * _0x2af7d5 * _0xfa7f53 - _0x2e3a30 * _0x43f3b8, _0x52d3f0 * _0xfa7f53 * _0xfa7f53 + _0x27bacb, 0, 0, 0, 0, 1];
    },
    invert(_0x65db8c) {
      const _0x5dbcd0 = _0x65db8c[0];
      const _0x48bcb3 = _0x65db8c[1];
      const _0x287879 = _0x65db8c[2];
      const _0x4e5554 = _0x65db8c[3];
      const _0x2aeb31 = _0x65db8c[4];
      const _0x7e38d9 = _0x65db8c[5];
      const _0x4f9b18 = _0x65db8c[6];
      const _0x2970f3 = _0x65db8c[7];
      const _0x103703 = _0x65db8c[8];
      const _0x4732f4 = _0x65db8c[9];
      const _0xe0de73 = _0x65db8c[10];
      const _0x267380 = _0x65db8c[11];
      const _0x4b08da = _0x65db8c[12];
      const _0x29272b = _0x65db8c[13];
      const _0x5e7f0c = _0x65db8c[14];
      const _0x3520ff = _0x65db8c[15];
      const _0x2cf28e = _0x5dbcd0 * _0x7e38d9 - _0x48bcb3 * _0x2aeb31;
      const _0x40adcc = _0x5dbcd0 * _0x4f9b18 - _0x287879 * _0x2aeb31;
      const _0x34eea4 = _0x5dbcd0 * _0x2970f3 - _0x4e5554 * _0x2aeb31;
      const _0x275dc8 = _0x48bcb3 * _0x4f9b18 - _0x287879 * _0x7e38d9;
      const _0x572547 = _0x48bcb3 * _0x2970f3 - _0x4e5554 * _0x7e38d9;
      const _0x29164f = _0x287879 * _0x2970f3 - _0x4e5554 * _0x4f9b18;
      const _0x3fd9fb = _0x103703 * _0x29272b - _0x4732f4 * _0x4b08da;
      const _0x178c68 = _0x103703 * _0x5e7f0c - _0xe0de73 * _0x4b08da;
      const _0xcbab6f = _0x103703 * _0x3520ff - _0x267380 * _0x4b08da;
      const _0x459f63 = _0x4732f4 * _0x5e7f0c - _0xe0de73 * _0x29272b;
      const _0x3694f6 = _0x4732f4 * _0x3520ff - _0x267380 * _0x29272b;
      const _0x24d8ff = _0xe0de73 * _0x3520ff - _0x267380 * _0x5e7f0c;
      let _0x3534df = _0x2cf28e * _0x24d8ff - _0x40adcc * _0x3694f6 + _0x34eea4 * _0x459f63 + _0x275dc8 * _0xcbab6f - _0x572547 * _0x178c68 + _0x29164f * _0x3fd9fb;
      _0x3534df = 1 / _0x3534df;
      return [(_0x7e38d9 * _0x24d8ff - _0x4f9b18 * _0x3694f6 + _0x2970f3 * _0x459f63) * _0x3534df, (_0x287879 * _0x3694f6 - _0x48bcb3 * _0x24d8ff - _0x4e5554 * _0x459f63) * _0x3534df, (_0x29272b * _0x29164f - _0x5e7f0c * _0x572547 + _0x3520ff * _0x275dc8) * _0x3534df, (_0xe0de73 * _0x572547 - _0x4732f4 * _0x29164f - _0x267380 * _0x275dc8) * _0x3534df, (_0x4f9b18 * _0xcbab6f - _0x2aeb31 * _0x24d8ff - _0x2970f3 * _0x178c68) * _0x3534df, (_0x5dbcd0 * _0x24d8ff - _0x287879 * _0xcbab6f + _0x4e5554 * _0x178c68) * _0x3534df, (_0x5e7f0c * _0x34eea4 - _0x4b08da * _0x29164f - _0x3520ff * _0x40adcc) * _0x3534df, (_0x103703 * _0x29164f - _0xe0de73 * _0x34eea4 + _0x267380 * _0x40adcc) * _0x3534df, (_0x2aeb31 * _0x3694f6 - _0x7e38d9 * _0xcbab6f + _0x2970f3 * _0x3fd9fb) * _0x3534df, (_0x48bcb3 * _0xcbab6f - _0x5dbcd0 * _0x3694f6 - _0x4e5554 * _0x3fd9fb) * _0x3534df, (_0x4b08da * _0x572547 - _0x29272b * _0x34eea4 + _0x3520ff * _0x2cf28e) * _0x3534df, (_0x4732f4 * _0x34eea4 - _0x103703 * _0x572547 - _0x267380 * _0x2cf28e) * _0x3534df, (_0x7e38d9 * _0x178c68 - _0x2aeb31 * _0x459f63 - _0x4f9b18 * _0x3fd9fb) * _0x3534df, (_0x5dbcd0 * _0x459f63 - _0x48bcb3 * _0x178c68 + _0x287879 * _0x3fd9fb) * _0x3534df, (_0x29272b * _0x40adcc - _0x4b08da * _0x275dc8 - _0x5e7f0c * _0x2cf28e) * _0x3534df, (_0x103703 * _0x275dc8 - _0x4732f4 * _0x40adcc + _0xe0de73 * _0x2cf28e) * _0x3534df];
    },
    tp(_0x5b6547, _0x5b4f99) {
      const _0x10beb6 = _0x5b6547[3] * _0x5b4f99[0] + _0x5b6547[7] * _0x5b4f99[1] + _0x5b6547[11] * _0x5b4f99[2] + _0x5b6547[15];
      return [(_0x5b6547[0] * _0x5b4f99[0] + _0x5b6547[4] * _0x5b4f99[1] + _0x5b6547[8] * _0x5b4f99[2] + _0x5b6547[12]) / _0x10beb6, (_0x5b6547[1] * _0x5b4f99[0] + _0x5b6547[5] * _0x5b4f99[1] + _0x5b6547[9] * _0x5b4f99[2] + _0x5b6547[13]) / _0x10beb6, (_0x5b6547[2] * _0x5b4f99[0] + _0x5b6547[6] * _0x5b4f99[1] + _0x5b6547[10] * _0x5b4f99[2] + _0x5b6547[14]) / _0x10beb6];
    },
    td(_0x1beccb, _0x2862dd) {
      return [_0x1beccb[0] * _0x2862dd[0] + _0x1beccb[4] * _0x2862dd[1] + _0x1beccb[8] * _0x2862dd[2], _0x1beccb[1] * _0x2862dd[0] + _0x1beccb[5] * _0x2862dd[1] + _0x1beccb[9] * _0x2862dd[2], _0x1beccb[2] * _0x2862dd[0] + _0x1beccb[6] * _0x2862dd[1] + _0x1beccb[10] * _0x2862dd[2]];
    }
  };
  const _0x581bc4 = new Float32Array(1);
  const _0x1ecd7f = new Uint32Array(_0x581bc4.buffer);
  function _0x186b4a(_0x3edf1d) {
    _0x581bc4[0] = _0x3edf1d;
    const _0x2242aa = _0x1ecd7f[0];
    const _0xd0c382 = _0x2242aa >>> 16 & 32768;
    let _0x4110aa = _0x2242aa >>> 12 & 2047;
    const _0x41381a = _0x2242aa >>> 23 & 255;
    if (_0x41381a < 103) {
      return _0xd0c382;
    } else if (_0x41381a > 142) {
      return _0xd0c382 | 31744 | ((_0x41381a === 255 ? 0 : 1) && 0);
    } else if (_0x41381a < 113) {
      _0x4110aa |= 2048;
      return _0xd0c382 | (_0x4110aa >> 114 - _0x41381a) + (_0x4110aa >> 113 - _0x41381a & 1);
    } else {
      return (_0xd0c382 | _0x41381a - 112 << 10 | _0x4110aa >> 1) + (_0x4110aa & 1);
    }
  }
  function _0x363db5(_0x3feb19 = "雪场资源未能载入。", _0x8b122e = _0x982779 => _0x982779) {
    const _0x3275ba = document.getElementById("app");
    const _0x561c56 = document.getElementById("fatal");
    if (!_0x561c56 || !_0x561c56.hidden) {
      return;
    }
    _0x561c56.querySelector("[role=\"alert\"]").textContent = _0x8b122e(_0x3feb19);
    const _0x94f899 = _0x561c56.querySelector("button");
    _0x94f899.textContent = _0x8b122e("重新加载雪场");
    _0x94f899.onclick = () => location.reload();
    _0x3275ba.hidden = !1;
    _0x3275ba.classList.add("scene-error");
    document.getElementById("title").classList.add("on");
    document.getElementById("bar").classList.remove("on");
    _0x561c56.hidden = !1;
    window.dispatchEvent(new Event("hemu:scene-error"));
  }
  const _0x97df78 = (() => {
    const _0x267cca = {
      rot: 0,
      w: 0,
      h: 0,
      forced: !1,
      flip: !1,
      wide: !0,
      short: !1
    };
    const _0x39fd20 = _0x1a170c => !!window.matchMedia && matchMedia(_0x1a170c).matches;
    const _0x525e0d = () => _0x39fd20("(pointer: coarse) and (hover: none)");
    _0x267cca.measure = function () {
      const _0x5bffcf = innerWidth;
      const _0x157de1 = innerHeight;
      _0x267cca.forced = _0x267cca.force ?? (_0x525e0d() && _0x157de1 > _0x5bffcf * 1.04);
      _0x267cca.rot = _0x267cca.forced ? _0x267cca.flip ? -90 : 90 : 0;
      _0x267cca.w = _0x267cca.forced ? _0x157de1 : _0x5bffcf;
      _0x267cca.h = _0x267cca.forced ? _0x5bffcf : _0x157de1;
      _0x267cca.wide = _0x267cca.w >= _0x267cca.h * 1.12;
      _0x267cca.short = _0x267cca.h < 520;
      return _0x267cca;
    };
    _0x267cca.layout = function (_0x251978) {
      _0x267cca.measure();
      _0x267cca.hh = _0x525e0d() || !_0x39fd20("(pointer: fine)") && "ontouchstart" in window;
      const _0x337f12 = _0x251978.classList;
      _0x337f12.toggle("rot", _0x267cca.forced);
      _0x337f12.toggle("flip", _0x267cca.forced && _0x267cca.flip);
      _0x337f12.toggle("wide", _0x267cca.wide);
      _0x337f12.toggle("short", _0x267cca.short);
      _0x337f12.toggle("desk", !_0x267cca.hh);
      _0x251978.style.width = _0x267cca.forced ? _0x267cca.w + "px" : "";
      _0x251978.style.height = _0x267cca.forced ? _0x267cca.h + "px" : "";
      _0x251978.style.setProperty("--cw", _0x267cca.w + "px");
      _0x251978.style.setProperty("--ch", _0x267cca.h + "px");
      return _0x267cca;
    };
    _0x267cca.x = _0x4d1ef6 => _0x267cca.rot === 90 ? _0x4d1ef6.clientY : _0x267cca.rot === -90 ? innerHeight - _0x4d1ef6.clientY : _0x4d1ef6.clientX;
    _0x267cca.y = _0x801455 => _0x267cca.rot === 90 ? innerWidth - _0x801455.clientX : _0x267cca.rot === -90 ? _0x801455.clientX : _0x801455.clientY;
    _0x267cca.angle = () => (((screen.orientation && screen.orientation.angle || window.orientation || 0) + (_0x267cca.rot === 90 ? 90 : _0x267cca.rot === -90 ? 270 : 0)) % 360 + 360) % 360;
    _0x267cca.gravity = function (_0x55d0d0) {
      if (!_0x267cca.forced) {
        return !1;
      }
      const _0x1f6523 = _0x55d0d0 > 0.5 ? !0 : _0x55d0d0 < -0.5 ? !1 : _0x267cca.flip;
      if (_0x1f6523 === _0x267cca.flip) {
        return false;
      } else {
        _0x267cca.flip = _0x1f6523;
        return true;
      }
    };
    return _0x267cca;
  })();
  function _0x6aae1b(_0xd70a98, _0xdf0f17) {
    const _0x1d5d84 = {
      N: _0xd70a98,
      n: 0
    };
    _0x1d5d84.put = () => {
      if (_0x1d5d84.n < _0x1d5d84.N) {
        _0x1d5d84.n++;
      }
    };
    _0x1d5d84.clear = () => {
      _0x1d5d84.n = 0;
    };
    _0x1d5d84.trim = function (_0x29a4a3, _0x5cbf92, _0x111573) {
      while (_0x1d5d84.n > 0) {
        const _0x1b8ef8 = ((_0x5cbf92 - _0x1d5d84.n) % _0xd70a98 + _0xd70a98) % _0xd70a98 * _0xdf0f17;
        const _0x168962 = _0x29a4a3[_0x1b8ef8 + 3];
        if (_0x111573 - _0x168962 < _0x29a4a3[_0x1b8ef8 + 10] && _0x168962 - _0x111573 < 60) {
          break;
        }
        _0x1d5d84.n--;
      }
    };
    _0x1d5d84.spans = function (_0x53be66, _0xe3edd1) {
      const _0x550d9d = _0x1d5d84.n;
      if (!_0x550d9d) {
        return;
      }
      const _0x61eab2 = ((_0x53be66 - _0x550d9d) % _0xd70a98 + _0xd70a98) % _0xd70a98;
      if (_0x61eab2 + _0x550d9d <= _0xd70a98) {
        _0xe3edd1(_0x61eab2, _0x550d9d);
      } else {
        _0xe3edd1(_0x61eab2, _0xd70a98 - _0x61eab2);
        _0xe3edd1(0, _0x550d9d - (_0xd70a98 - _0x61eab2));
      }
    };
    return _0x1d5d84;
  }
  function _0x169053(_0x2adf6a) {
    let _0x2773b2;
    do {
      _0x2773b2 = _0x2adf6a.next();
    } while (!_0x2773b2.done);
    return _0x2773b2.value;
  }
  async function _0x2e286a(_0x46778b, _0x51932f, _0x134688 = () => !0) {
    try {
      while (_0x134688()) {
        const _0x28f746 = performance.now() + 8;
        do {
          const _0x98e10 = _0x46778b.next();
          if (_0x98e10.done) {
            return _0x98e10.value;
          }
        } while (performance.now() < _0x28f746);
        await _0x51932f();
      }
      return null;
    } finally {
      _0x46778b.return?.();
    }
  }
  const _0x5882a7 = (() => {
    const _0x48fbc6 = {
      雪场礼包: "Resort gifts",
      礼包兑换: "Redeem gift",
      兑换凭证: "Redeem voucher",
      "禾木 · 吉克普林": "Hemu · Jikepulin",
      装扮: "Outfits",
      圣诞装扮: "Christmas outfits",
      经典装扮: "Classic outfit",
      穿上圣诞装扮: "Wear Christmas outfit",
      购买指引: "How to buy",
      "请在小红书搜索「胖蟹工坊」，从笔记打开「胖蟹的礼物柜」。": "Search Xiaohongshu for 胖蟹工坊 and open 胖蟹的礼物柜 from a workshop post.",
      "正在载入领取界面…": "Loading gift redemption…",
      "礼包兑换未能载入。请点「返回」，再点「重新加载雪场」。": "Gift redemption could not load. Tap Back, then Reload resort.",
      输入六位兑换码: "Enter six-digit code",
      导入密钥照片: "Import key photo",
      六位兑换码: "Six-digit code",
      兑换: "Redeem",
      "激活卡已保存。": "Activation card saved.",
      "已领取两套圣诞装扮。": "Both Christmas outfits unlocked.",
      "此存档已经领取过圣诞装扮。": "This save already has the Christmas outfits.",
      "请在礼物柜获取最新六位兑换码。": "Get the current six-digit code from Token Vault.",
      "兑换码无效或已过期，请核对令牌台上的当前兑换码。": "This code is invalid or has expired. Check the current code in Token Vault.",
      "这张卡或兑换码无效，或属于其他游戏。": "This card or code is invalid or belongs to another game.",
      "没有读到礼包卡，请选相册里的完整原图。": "Could not read the card. Select the full original image from your photos.",
      "礼包卡已过期，请到令牌台重新保存。": "This card has expired. Save a fresh one from Token Vault.",
      "礼包卡时间与本机不符，请检查系统时间。": "The card time differs from this device. Check your system clock.",
      "请用当前设备在令牌台重新生成礼包卡。": "Generate a new gift card in Token Vault on this device.",
      "尝试次数过多，请稍后再试。": "Too many attempts. Try again shortly.",
      "当前环境暂时无法验证礼包。": "Gift verification is currently unavailable on this device.",
      "领取未能保存，请重试。": "The claim could not be saved. Please try again.",
      "正在处理，请稍候。": "Processing…",
      "禾木 · 阿勒泰": "Hemu · Altai",
      吉克普林: "Jikepulin",
      "从云霄峰直滑，或先选一条雪道。": "Ski from Yunxiaofeng or pick your trail.",
      双板: "Skis",
      单板: "Board",
      开始滑行: "Start skiing",
      跳台路线: "Jump lines",
      云海路线: "Cloud sea route",
      第五跳后右转进向阳支线: "After jump 5, turn right for Sunward.",
      "N1 起滑，向左看云海": "On N1, look left for clouds.",
      "台沿松开空格起跳，腾空横拖转体": "Release Space at the lip. Drag sideways in the air to spin.",
      "台沿松开「跳」起跳，腾空横拖转体": "Release Jump at the lip. Swipe sideways in the air to spin.",
      "雪场加载中…": "Loading resort…",
      "暂停后在「角色」换板": "Pause and open Rider to switch gear.",
      在地图上找索道和雪道: "Find lifts and trails on the map.",
      远山渐近: "The peaks draw near",
      风过松林: "Wind in the pines",
      板下新雪: "Fresh snow underfoot",
      选择形象: "Choose character",
      选择雪具: "Choose equipment",
      男性角色: "Male character",
      女性角色: "Female character",
      男: "Male",
      女: "Female",
      "深蓝上衣、黑色背心与兔耳头盔": "Navy top, black vest and bunny-eared ski helmet",
      "男女形象均支持双板和单板。": "Both characters can use skis or a snowboard.",
      角色: "Rider",
      "RIDER · 角色": "RIDER",
      选择角色: "Choose rider",
      双板滑雪者: "Skier",
      单板滑手: "Snowboarder",
      双板与雪杖: "Skis and poles",
      "左脚在前，侧身换刃": "Left foot forward, toe and heel edges",
      "下缆车后可以换角色。": "You can change rider after getting off the lift.",
      "落地后可以换角色。": "You can change rider after landing.",
      "站稳后可以换角色。": "You can change rider once you are on your feet.",
      刹车: "Brake",
      按住刹车: "Hold to brake",
      换刃转弯: "Switch edges to turn",
      向板头或板尾移动重心: "Shift weight toward the nose or tail",
      "低速蹬雪，高速压低身体": "Push off at low speed, tuck at higher speed",
      左右拖动换刃: "Drag left or right to switch edges",
      "A / D 换刃 · C 刹车": "A / D to turn · C to brake",
      "W / S 移动重心 · 空格起跳": "W / S to shift weight · Space to jump",
      "松开「跳」起跳 · 按住「刹车」减速": "Release Jump to lift off · Hold Brake to slow down",
      "A / D 换刃 · W / S 移动重心 · C 刹车 · 空格起跳": "A / D to turn · W / S to shift weight · C to brake · Space to jump",
      "左右拖动换刃 · 上下拖动移重心 · 用屏幕按键起跳和刹车": "Drag sideways to turn or up and down to shift weight. Use the Jump and Brake buttons.",
      "一个人，一座山，一直往下": "One skier, one mountain, all the way down",
      沉浸模式: "Immersive",
      "捏一下手指 出发": "Pinch to start",
      "左右歪头转弯 · 头往前压板头，往后压板尾": "Lean your head to turn · forward for the tips, back for the tails",
      "右手捏住 蹲低加速 · 左手捏住 蓄力，松开起跳": "Right pinch held: tuck · Left pinch held: load a jump, let go to fly",
      按数码表冠退出: "Press the Digital Crown to leave",
      出发: "Start",
      场景: "Scene",
      视角: "Views",
      操作: "Controls",
      回车: "Enter",
      静音: "Mute",
      全屏: "Full screen",
      退出全屏: "Exit full screen",
      "画面和声音全部由代码实时生成，没有一张贴图、一段录音。戴上耳机更好。": "Every picture and every sound is made live by code: not one texture, not one recording. Best with headphones.",
      "画面和声音全部由代码实时生成，戴上耳机更好。": "Every picture and every sound is made live by code. Best with headphones.",
      "戴上耳机更好。": "Best with headphones.",
      "← → 或 A D 转弯 · 空格 跳 · ↓ 或 S 加速": "← → or A D to turn · Space to jump · ↓ or S to tuck",
      按住屏幕左右拖动转弯: "Hold and drag left or right to turn",
      倾斜手机或按住屏幕左右拖动转弯: "Tilt the phone, or hold and drag, to turn",
      "倾斜手机或左右拖动转弯，上下拖动调整重心": "Tilt or drag sideways to turn. Drag up or down to shift your weight.",
      倾斜手机: "Tilt the phone",
      "左右倾斜转弯。出发或继续时的握姿就是正中。": "Tilt left or right to turn. The way you hold the phone when you start or resume is your center.",
      "右下角 跳 / 加速": "Jump and Tuck at bottom right",
      "倾斜手机转弯，或按住屏幕左右拖动": "Tilt the phone to turn, or hold and drag",
      山脊覆雪: "Snow along the ridge",
      城在山那头: "Beyond the ridge, a city",
      山外有天: "Sky beyond the peaks",
      鹿过林间: "Deer among the trees",
      雪上留痕: "Tracks in the snow",
      松林入望: "Pines in the distance",
      星河渐深: "A river of stars",
      侧耳听风: "Listen to the wind",
      云影过山: "Cloud shadows drift",
      雪落无声: "Snow falls softly",
      山下见: "See you in the valley",
      "这台设备的浏览器不支持 WebGL2，画面无法启动。": "This browser does not support WebGL2, so the picture cannot start.",
      "此设备无法开启 3D 滑行。可重新加载，或在支持 WebGL2 的设备上打开。": "3D skiing is unavailable on this device. Reload or open on a device that supports WebGL2.",
      "雪场资源未能载入。": "The resort could not load.",
      重新加载雪场: "Reload resort",
      "落差 M": "DROP M",
      落差: "DROP",
      "距离 M": "DISTANCE M",
      "距离 KM": "DISTANCE KM",
      "极速 KM/H": "TOP KM/H",
      "飞行 M": "AIR M",
      "飞行 ": "AIR ",
      日出: "Sunrise",
      日落: "Sunset",
      加速: "Tuck",
      跳: "Jump",
      换视角: "Change view",
      菜单: "Menu",
      声音开关: "Sound on or off",
      暂停: "Paused",
      像握方向盘一样倾斜手机: "Tilt the phone like a steering wheel",
      "按住屏幕，左右拖动": "Hold the screen, drag left or right",
      "连着转弯，把雪扬起来": "Link your turns, throw up the snow",
      "按住「跳」蓄力，松开起跳": "Hold Jump to load up, let go to fly",
      "← → 转弯 · ↑ ↓ 压板头 / 板尾 · 空格 跳 · Shift 加速": "← → to turn · ↑ ↓ weight on the tips / tails · Space to jump · Shift to tuck",
      "按住屏幕，左右拖转弯，上下拖压板头 / 板尾": "Hold and drag: across to turn, up for the tips, down for the tails",
      "↑ 压板头入弯 · ↓ 压板尾出弯 · 空格 跳": "↑ tips into a turn · ↓ tails out of it · Space to jump",
      "压板头 · 压板尾：入弯压头切得紧，出弯压尾冲出去，弯尾还压头会搓雪减速": "Weight on the tips or the tails: tips into a turn to bite, tails out of it to shoot on; still on the tips at the end, the tails skid and slow you",
      上下拖动: "Drag up / down",
      "往上压板头，往下压板尾": "Up puts weight on the tips, down on the tails",
      前后重心: "Fore / aft",
      "空格 跳（按住蓄力） · ↓ 加速": "Space to jump (hold to load up) · ↓ to tuck",
      "← →  或  A D  转弯": "← →  or  A D  to turn",
      画面断开了: "THE PICTURE WAS LOST",
      点一下重新上山: "Tap to ski again",
      开阔大坡: "Open Bowl",
      陡坡: "The Steeps",
      树林: "Glade",
      起伏: "Rollers",
      雪槽: "Gully",
      跳台: "Kickers",
      深粉雪: "Deep Powder",
      山脊: "Ridge",
      蘑菇: "Moguls",
      林道: "Forest Lane",
      自动: "Auto",
      白天: "Day",
      傍晚: "Golden hour",
      粉霞: "Pink afterglow",
      黄昏: "Dusk",
      夜晚: "Night",
      极光之夜: "Aurora night",
      黎明: "Dawn",
      晴: "Clear",
      小雪: "Light snow",
      中雪: "Snow",
      大雪: "Heavy snow",
      雷暴雪: "Thundersnow",
      云海: "Sea of clouds",
      上午: "Morning",
      中午: "Midday",
      下午: "Afternoon",
      固定: "Held",
      追尾: "Chase",
      第一人称: "First person",
      雪板尖: "Ski tips",
      贴雪: "Low",
      俯瞰: "Overhead",
      左侧: "Left side",
      右侧: "Right side",
      正面: "Front",
      远摄: "Telephoto",
      身后跟滑: "Follow behind",
      雪镜内的视野: "At eye level",
      板头与飞雪: "Tips and spray",
      雪面广角: "Wide angle",
      从高处看弯线: "See your line",
      侧看换刃: "Edge changes",
      看上身动作: "Upper body",
      长焦跟拍: "Long lens",
      鹿: "Deer",
      雪兔: "Snow hare",
      狐狸: "Fox",
      北山羊: "Ibex",
      金雕: "Golden eagle",
      动物: "Animal",
      航班: "Airliner",
      赤狐: "Red fox",
      欧亚红松鼠: "Eurasian red squirrel",
      白天到林缘找松鼠: "Look for squirrels at the forest edge in daylight.",
      白天到山脊找金雕: "Look for golden eagles on the high ridges in daylight.",
      时间: "Time",
      天气: "Weather",
      路段: "Runs",
      山: "Mountain",
      偶遇: "Encounters",
      "say:时间": "TIME",
      "say:天气": "WEATHER",
      "say:路段": "RUN",
      "say:山": "MOUNTAIN",
      "say:偶遇": "ENCOUNTER",
      "say:视角": "VIEW",
      "say:模式": "MODE",
      "航班 · 还在天上": "Airliner · still up there",
      "航班 · 看左上方": "Airliner · look up to the left",
      "航班 · 看右上方": "Airliner · look up to the right",
      "PAUSED · 暂停": "PAUSED",
      "MENU · 菜单": "MENU",
      继续滑: "Ski on",
      拍照: "Photo",
      "PHOTO · 拍照": "PHOTO",
      返回: "Back",
      复位: "Reset",
      隐藏文字: "Hide text",
      升高: "Up",
      降低: "Down",
      "暂停菜单里点「拍照」：时间全部停住，界面收起，自由移动镜头取景，再按快门存图。": "Photo, in the pause menu: time stops, the interface goes away, move the lens anywhere and press the shutter to save the picture.",
      保存到相册: "Save",
      继续拍: "Keep shooting",
      也可以长按图片保存: "Or press and hold the picture to save it",
      正在保存: "Saving…",
      已保存: "Saved",
      没能拍下来: "Could not take the picture",
      已打开分享: "Share sheet opened",
      已取消保存: "Save cancelled",
      请允许访问相册: "Allow photo library access",
      当前环境不支持保存照片: "Saving photos is unavailable here",
      "右边拖动转视角 · 左边摇杆移动 · 双指缩放": "Drag on the right to look · stick on the left to move · pinch to zoom",
      "拖动鼠标转视角 · WASD 移动 · Q E 升降 · 滚轮缩放 · Z C 歪斜 · R 复位 · H 隐藏文字": "Drag to look · WASD to move · Q E down / up · wheel to zoom · Z C tilt · R reset · H hide text",
      环境: "Environment",
      换一座山: "New mountain",
      操作说明: "Controls",
      设置: "Settings",
      回到山顶: "Back to the top",
      版本对比: "Versions",
      分享: "Share",
      "SHARE · 分享": "SHARE",
      赞赏作者: "Support the creator",
      支持作者: "Support the creator",
      解锁雪具与角色: "Unlock equipment and riders",
      解锁野雪路线: "Unlock backcountry trails",
      解锁更多玩法: "Unlock more ways to ski",
      "一次解锁单双板、角色、野卡峡与所有野雪道。": "Claim both ski and snowboard options, riders, Yekaxia and all backcountry trails together.",
      "喜欢这座雪场？可以回到原笔记，留下你的滑行体验。": "Enjoying the resort? Return to the original note to tell us about your run.",
      "欢迎在原笔记评论、点赞或收藏。": "You’re welcome to comment, like or save the original note.",
      "这个游戏太好玩了，推荐！": "This game is so much fun. Give it a try!",
      "先存一下，下次来试试单板。": "Saving this so I can try snowboarding next time.",
      "想找人一起滑这条雪道，先分享给我的雪搭子！": "My ski buddy would love this trail. Sending it to them!",
      "禾木的雪景好美，收藏了，留着慢慢滑。": "The snow in Hemu is gorgeous. Saving this for a few more runs.",
      游戏: "Games",
      游戏作品墙: "Game gallery",
      "关注作者请点右上角胶囊「更多 ···」，再点作者旁的「关注」。": "To follow, tap More (…) in the upper-right capsule, then Follow beside the creator.",
      "点小红书顶部的作者按钮，再点「关注」。": "Tap the creator button at the top of Xiaohongshu, then choose Follow.",
      "从笔记回来后，点「确认解锁」即可继续滑行。": "Back from the note? Confirm the unlock to keep skiing.",
      确认解锁: "Confirm unlock",
      直接解锁: "Unlock now",
      去评论: "Open comments",
      "正在打开评论…": "Opening comments…",
      "暂时无法打开评论，可回到原笔记查看。": "Couldn’t open comments. You can find them on the original note.",
      "请先结束当前分享或录制。": "Finish sharing or recording first.",
      当前小工具暂未开放赞赏: "Creator support is unavailable for this mini tool.",
      "暂时无法打开赞赏，请稍后再试": "Couldn’t open creator support. Try again later.",
      "分享 3:4 雪景竖图，笔记会带上雪场话题和本次滑行记录。": "Share a 3:4 portrait with resort topics and details from your run.",
      发图文笔记: "Post a photo note",
      存到相册: "Save to photos",
      关注作者: "Follow the author",
      录制滑行: "Record run",
      结束录屏: "Stop recording",
      查看视频: "View clip",
      视频预览: "Video preview",
      滑行工具: "Run tools",
      "滑行工具，正在录制": "Run tools, recording in progress",
      切换视角: "Next view",
      保存视频: "Save video",
      当前浏览器不支持录像: "Recording unavailable in this browser",
      "录制未完成，点按重试": "Recording incomplete. Tap to retry.",
      发视频笔记: "Post a video note",
      丢弃视频: "Discard clip",
      从相册选视频: "Choose a video",
      "可先预览，再到小红书编辑并发布。": "Preview your clip here, then edit and post it in Xiaohongshu.",
      "只录滑行画面，最长 30 秒。可在右侧菜单提前结束。": "Record up to 30 seconds of silent gameplay. Open the right-hand arrow and tap Stop to finish early.",
      "开始滑行后，可在这里录制视频。": "Start a run to record a clip here.",
      "可用系统录屏，再从相册选取 6 MiB 以内的 MP4。": "Use your screen recorder, then choose an MP4 up to 6 MiB.",
      "录制未完成，请重试或从相册选取 MP4。": "Recording did not finish. Try again or choose an MP4.",
      录屏未完成: "Recording incomplete",
      "可在小红书笔记编辑页预览这段视频。": "Open the Xiaohongshu note editor to preview this clip.",
      "此设备无法录制 MP4，可用系统录屏后从相册选取。": "Use your device’s screen recorder, then choose the MP4 from your photos.",
      "请选择 6 MiB 以内的 MP4 视频。": "Choose a nonempty MP4 up to 6 MiB.",
      "正在准备视频…": "Preparing your clip…",
      "正在打开视频笔记…": "Opening the video editor…",
      "视频准备失败，点「发视频笔记」可重试。": "Couldn’t prepare the clip. Tap “Post a video note” to try again.",
      "没能打开视频笔记，视频已保留，可重试。": "Couldn’t open the editor. Your clip is ready to retry.",
      已存到相册: "Saved to photos",
      没能存到相册: "Could not save to photos",
      没能打开发笔记: "Could not open the note editor",
      "正在截图…": "Taking the picture…",
      "滑行画面会裁成 3:4 竖图，速度、落差和山名会写入笔记正文。": "Your note includes a 3:4 portrait photo, with speed, vertical drop and the mountain in the caption.",
      排行榜: "Leaderboard",
      "RANKING · 排行榜": "LEADERBOARD",
      极速: "Top speed",
      最远飞行: "Longest flight",
      滑雪时长: "Time skied",
      今日: "Today",
      本周: "This week",
      总榜: "All time",
      我: "Me",
      雪友: "A skier",
      "读取中…": "Loading…",
      "还没有成绩，滑一趟就会上榜": "No score yet: ski a run and you are on it",
      今天还没有人上榜: "Nobody on the board yet today",
      还没有人上榜: "Nobody on the board yet",
      "榜单还在准备，稍后再看": "The board is getting ready, look again soon",
      "暂时读不到榜单，稍后再看": "The board cannot be read right now, look again soon",
      "今日和本周按北京时间重新开始，总榜一直保留。每人只留最好的一次。": "Today and this week start again on Beijing time; all time is kept. Each skier keeps only their best.",
      今日排名: "Today",
      "TIME · 时段": "TIME OF DAY",
      "WEATHER · 天气": "WEATHER",
      "VIEW · 视角": "VIEW",
      "RUN · 路段": "RUN",
      "ENCOUNTER · 偶遇": "ENCOUNTER",
      "MOUNTAIN · 山": "MOUNTAIN",
      "CONTROLS · 操作说明": "CONTROLS",
      "SETTINGS · 设置": "SETTINGS",
      "VERSIONS · 版本对比": "VERSIONS",
      "时段设为「自动」后，昼夜会继续交替。自动天气随游戏时间变化。": "Set the time of day to Auto to resume the day and night cycle. Automatic weather follows the in-game clock.",
      "在云霄峰道口面向下坡，向左看山脊间的云海。": "At the top of the Yunxiao Peak run, face downhill and look left to see clouds filling the valleys.",
      "晴朗的白天，面向太阳可以看到雪坡上的时空之门。": "On a clear day, face the sun to see the Time Gate above the snow.",
      "晴夜向北看，暗红色光幕浮在山脊上方。": "On a clear night, look north for a deep red curtain above the ridgeline.",
      "日落后，在 N11 望泉道朝东北仰望，可见粉霞下的白色山脊。": "After sunset, look up to the northeast from N11 Wangquan to see the white ridge beneath the pink sky.",
      "V 切换 · Shift+V 上一个 · 右键拖动或 I J K L 环顾": "V next · Shift+V previous · Right-drag or I J K L to look around",
      "点右侧箭头，再点眼形图标切换视角 · 双指拖动环顾": "Open the right-hand arrow, then tap the eye for the next view · Drag with two fingers to look around",
      "选一种地形，会跳到前方最近的那一段；亮着的是你现在所在的路段。": "Pick a kind of terrain to go to the nearest stretch of it ahead; the lit one is where you are now.",
      "选了就回到滑雪：动物会出现在前方不远处，航班从天上飞过。": "A pick takes you back to skiing: the animal turns up a little way ahead, the airliner passes overhead.",
      "每座山由一个编号生成。地址栏里的 #seed-编号 发给别人，就是同一座山。「今日之山」每天一座，所有人同一座，北京时间零点换；从山顶一口气滑完前三段，会记下你的用时。": "Every mountain grows from a number. Send someone the #seed-number in the address bar and they get the same mountain. Today's mountain is one a day, the same for everyone, and changes at midnight Beijing time; ski its first three stretches in one go from the top and your time is kept.",
      寒烟山: "Mount Cold Smoke",
      滑过的山: "Mountains skied",
      "SKIED · 滑过的山": "SKIED",
      "点一座山就换过去。每座山记着你在那儿的最好成绩，存在这台设备上。": "Pick a mountain to go there. Each one keeps your bests, on this device.",
      还没滑过: "Not yet",
      今日之山: "Today's mountain",
      "say:今日之山": "TODAY'S MOUNTAIN",
      最远: "Farthest",
      "你今天在这座山上：": "Your best here today: ",
      今天还没在这座山上滑过: "Not skied here yet today",
      "今日之山：从山顶一口气滑完前三段的平均速度，北京时间零点换山。每人只留最好的一次。": "Today's mountain: average speed over its first three stretches, skied in one go from the top. The mountain changes at midnight Beijing time. Each skier keeps only their best.",
      前三段: "First three",
      "滑雪时长只算总榜，一直累计。": "Time skied is all time only, and keeps adding up.",
      飞行: "Air",
      "今日之山 · 前三段": "TODAY'S MOUNTAIN · FIRST THREE",
      "今日之山 · 平均速度": "Today's mountain · average speed",
      "转弯（按久了会切雪）": "Turn (hold longer to carve)",
      空格: "Space",
      "跳，按住蓄力": "Jump, hold to load up",
      "压低加速，慢的时候撑杖": "Tuck for speed, pole when slow",
      "右键拖\u3000I J K L": "Right-drag\u3000I J K L",
      环顾四周: "Look around",
      "换时间 · 换天气": "Time · weather",
      下一种路段: "Next run",
      "叫出动物 · 航班": "Animal · airliner",
      "静音 · 全屏": "Mute · full screen",
      "菜单 · 这一页": "Menu · this page",
      "菜单 · 这一页 · 版本对比": "Menu · this page · versions",
      随机天气: "Random weather",
      最短: "Shortest",
      最长: "Longest",
      过渡: "Fade",
      种子: "Seed",
      不连着同一种: "Never twice in a row",
      秒: "s",
      "开场先是小雪，之后按这些数字自己换。改一个，当前这一刻就按新的重算。": "The opening spell is light snow; after that these numbers take over. Change one and this moment is worked out again.",
      按住拖动: "Hold & drag",
      "左右拖动转弯，大幅转向时雪花变大": "Drag left or right to turn. A wider turn brings out a larger snowflake.",
      "按住蓄力，松开起跳": "Hold to load up, let go to fly",
      "按住压低，慢的时候自动撑杖": "Hold to tuck; poles by itself when slow",
      机位: "Camera",
      两指拖动: "Two-finger drag",
      "Shift + 字母 往回切换。": "Shift + the letter steps back.",
      "声音 开": "Sound on",
      "声音 关": "Sound off",
      "陀螺仪 开": "Gyroscope on",
      "陀螺仪 关": "Gyroscope off",
      "小地图 常显": "Minimap always on",
      "小地图 自动": "Minimap auto",
      "画质 自动": "Quality: auto",
      "画质 高": "Quality: high",
      "画质 均衡": "Quality: balanced",
      "画质 流畅": "Quality: smooth",
      语言: "Language",
      "给验收用，不是游戏的一部分 · 小圆点是推荐的版本": "For review, not part of the game · the dot marks the recommended version",
      恢复推荐: "Reset to recommended",
      推荐: "Recommended",
      镜头: "Camera",
      人物与动作: "Skier & motion",
      画面: "Picture",
      雪: "Snow",
      场景与天气: "Scene & weather",
      手感: "Feel",
      新加的: "New",
      追身镜头: "Chase camera",
      林间镜头: "Camera in trees",
      穿林: "Through the trees",
      树林闪烁: "Woods flicker",
      分段机位: "Camera per run",
      雪板尖机位: "Ski-tips camera",
      俯冲手位: "Hands in a tuck",
      四角模糊: "Corner blur",
      雪面颤动: "Snow chatter",
      风压抖动: "Wind buffet",
      人物模型: "Skier model",
      衣服: "Clothing",
      持杖: "Pole carry",
      人物动作: "Skier motion",
      逆光光斑: "Lens ghosts",
      高光: "Highlights",
      夜间雪雾: "Spray at night",
      夜空颜色: "Night sky colour",
      小云: "Small clouds",
      雪幕高度: "Spray height",
      闪光: "Sparkle",
      雪团: "Snow clumps",
      镜头上的雪: "Snow on the lens",
      粉雪深度: "Powder depth",
      风吹雪: "Blowing snow",
      岩壁: "Rock walls",
      夜里的月亮: "Moon at night",
      极光: "Aurora",
      和星云轮流: "Takes turns with nebula",
      随机: "Random",
      大雪样式: "Heavy snow style",
      山脊树: "Ridge trees",
      跳台旗: "Jump flags",
      入雪深浅: "Ski sink",
      风声: "Wind sound",
      键盘转弯: "Keyboard turns",
      "A / D 转弯": "A / D to turn",
      "W / S 调整重心 · 空格起跳": "W / S shifts weight · Space to jump",
      "空格起跳 · S 加速": "Space to jump · S to tuck",
      现在的: "Current",
      原来: "Original",
      原样: "As was",
      新的: "New",
      低机位: "Low",
      折中: "Middle",
      贴近: "Closer",
      原位淡树: "Fade trees",
      树会淡出: "Trees fade out",
      树留着: "Trees stay",
      "原来（逐帧颗粒）": "Original (grain every frame)",
      稳定: "Steady",
      不变: "Fixed",
      按路段大变: "Big",
      轻微变化: "Subtle",
      贴板: "On the ski",
      大腿: "Thigh",
      头盔: "Helmet",
      压低: "Low",
      面前: "In front",
      无: "None",
      轻: "Light",
      明显: "Strong",
      关: "Off",
      开: "On",
      有: "On",
      更强: "Stronger",
      没有: "None",
      真实: "Realistic",
      多一些: "More",
      再多一点: "Even more",
      没有冰晶群: "No swarms",
      水珠: "Droplets",
      白雪被吹走: "Blown off",
      先白后化: "Melts",
      平整: "Smooth",
      自然: "Natural",
      厚实: "Thick",
      手在前: "Hands forward",
      更舒展: "Looser",
      渐白: "Roll to white",
      暗蓝头灯: "Headlamp blue",
      月光亮些: "Moonlit",
      收: "Toned",
      更收: "More toned",
      碎云: "Broken",
      去掉小云: "None",
      处处都高: "Tall",
      按雪况: "By the snow",
      浮在面上: "On top",
      没过靴子: "Boot deep",
      没过膝盖: "Knee deep",
      斑块: "Patches",
      岩带: "Bands",
      多岩: "Rocky",
      月牙: "Crescent",
      盈凸: "Gibbous",
      阵雪: "Showers",
      暴风雪: "Blizzard",
      风旗云杉: "Flag spruce",
      宽旗: "Wide flags",
      羽毛旗: "Feather flags",
      浅: "Shallow",
      适中: "Medium",
      深: "Deep",
      大一点: "Louder",
      更大: "Loudest",
      按半秒就搓: "Skid after ½ s",
      按两秒才搓: "Skid after 2 s",
      横过来才搓: "Side-on only",
      滑行手感: "Ski feel"
    };
    const _0x44ce21 = "coldsmoke.lang";
    const _0x33ed49 = {
      EN: _0x48fbc6,
      lang: "zh",
      subs: []
    };
    const _0x93c30a = _0x4e6156 => _0x4e6156 === "zh" || _0x4e6156 === "en" ? _0x4e6156 : null;
    function _0x32b746() {
      try {
        const _0x3097e2 = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
        if (/^zh\b/i.test(String(_0x3097e2[0] || ""))) {
          return "zh";
        } else {
          return "en";
        }
      } catch {
        return "zh";
      }
    }
    _0x33ed49.preferredLanguage = function () {
      let _0x2a697f = null;
      let _0x11cc36 = null;
      try {
        _0x2a697f = _0x93c30a(new URLSearchParams(location.search).get("lang"));
      } catch {}
      try {
        _0x11cc36 = _0x93c30a(_0x2a155f.getItem(_0x44ce21));
      } catch {}
      return _0x2a697f || _0x11cc36 || _0x32b746();
    };
    _0x33ed49.lang = _0x33ed49.preferredLanguage();
    _0x33ed49.en = () => _0x33ed49.lang === "en";
    _0x33ed49.t = _0x18e089 => {
      if (_0x33ed49.lang !== "en" || _0x18e089 == null) {
        return _0x18e089;
      }
      const _0x20f0e1 = String(_0x18e089);
      const _0x58e580 = _0x48fbc6[_0x20f0e1];
      if (_0x58e580 != null) {
        return _0x58e580;
      }
      const _0x5d51ff = _0x20f0e1.trim();
      if (_0x48fbc6[_0x5d51ff] != null) {
        return _0x20f0e1.replace(_0x5d51ff, _0x48fbc6[_0x5d51ff]);
      } else {
        return _0x20f0e1;
      }
    };
    let _0x2f2e0c = new Map();
    _0x33ed49.capture = function (_0x406407, _0x55f443 = _0x2f2e0c) {
      _0x2f2e0c = new Map();
      function _0x5a5cca(_0x20918d) {
        const _0x1dc279 = _0x55f443.get(_0x20918d) ?? _0x20918d.nodeValue;
        if (_0x48fbc6[_0x1dc279.trim()] != null) {
          _0x2f2e0c.set(_0x20918d, _0x1dc279);
        }
      }
      const _0x42b4e3 = document.createTreeWalker(_0x406407, NodeFilter.SHOW_TEXT);
      for (let _0x4a6312 = _0x42b4e3.nextNode(); _0x4a6312; _0x4a6312 = _0x42b4e3.nextNode()) {
        _0x5a5cca(_0x4a6312);
      }
      for (const _0x15d4fa of _0x406407.querySelectorAll("[aria-label],[title]")) {
        for (const _0x4859a3 of ["aria-label", "title"]) {
          const _0x21e14d = _0x15d4fa.getAttributeNode(_0x4859a3);
          if (_0x21e14d) {
            _0x5a5cca(_0x21e14d);
          }
        }
      }
      _0x33ed49.apply();
      return _0x2f2e0c;
    };
    _0x33ed49.apply = function () {
      const _0x1d56b4 = document.documentElement;
      const _0x3cc1ab = _0x33ed49.lang === "en" ? "en" : "zh-CN";
      if (_0x1d56b4.lang !== _0x3cc1ab) {
        _0x1d56b4.lang = _0x3cc1ab;
      }
      const _0x59d8f6 = document.getElementById("app");
      if (_0x59d8f6) {
        _0x59d8f6.classList.toggle("en", _0x33ed49.lang === "en");
      }
      for (const [_0x27a7e6, _0x43f3a1] of _0x2f2e0c) {
        const _0x1f94c0 = _0x33ed49.t(_0x43f3a1);
        if (_0x27a7e6.nodeValue !== _0x1f94c0) {
          _0x27a7e6.nodeValue = _0x1f94c0;
        }
      }
      if (typeof self !== "undefined") {
        self.HomeAccess?.relabel?.(_0x33ed49);
      }
    };
    _0x33ed49.set = function (_0x27f933) {
      _0x27f933 = _0x93c30a(_0x27f933);
      if (!!_0x27f933 && _0x27f933 !== _0x33ed49.lang) {
        _0x33ed49.lang = _0x27f933;
        try {
          _0x2a155f.setItem(_0x44ce21, _0x27f933);
        } catch {}
        _0x33ed49.apply();
        for (const _0x1fcbae of _0x33ed49.subs) {
          try {
            _0x1fcbae(_0x27f933);
          } catch (_0x4fd112) {
            console.warn(_0x4fd112);
          }
        }
      }
    };
    _0x33ed49.on = _0x2a4668 => _0x33ed49.subs.push(_0x2a4668);
    return _0x33ed49;
  })();
  const _0x4c1c22 = document.getElementById("app");
  const _0x30ba2d = new URLSearchParams(location.search);
  const _0x1487af = _0x30ba2d.get("world") !== "cold-smoke";
  _0x4c1c22.classList.toggle("resort", _0x1487af);
  if (self.COLD_SMOKE?.minitool) {
    self.HEMU_SHOW_ERROR = _0x557860 => _0x363db5(_0x557860, _0x5882a7.t);
    document.addEventListener("error", _0x1d3374 => {
      const _0x499253 = _0x1d3374.target;
      if (_0x499253?.tagName === "SCRIPT" && /^\.\/(?:world|terrain\/(?:detail|backdrop)|app)\.js$/.test(_0x499253.getAttribute("src"))) {
        self.HEMU_SHOW_ERROR("雪场资源未能载入。");
      }
    }, true);
  }
  if (!_0x1487af || _0x30ba2d.has("autostart") || _0x30ba2d.has("manual") && !_0x30ba2d.has("ui")) {
    _0x4c1c22.hidden = !1;
    return;
  }
  let _0x4dc22b = null;
  try {
    const _0x2ca1bc = window.AudioContext || window.webkitAudioContext;
    if (_0x2ca1bc) {
      _0x4dc22b = new _0x2ca1bc({
        latencyHint: "interactive"
      });
    }
  } catch (_0x6349d9) {
    console.warn("audio unavailable", _0x6349d9);
  }
  _0x4c1c22.hidden = !1;
  const _0x5c20ef = document.getElementById("load");
  const _0xb4f541 = document.getElementById("load-stage");
  const _0x2c20bc = document.getElementById("title");
  const _0x3369f6 = document.getElementById("title-rider");
  const _0x37a1e4 = {};
  let _0x597ed3 = !self.GameStore;
  function _0x3d0584() {
    _0x97df78.layout(_0x4c1c22);
    self.XHS?.layout?.();
    self.HemuToyContainer?.applyInsets?.();
  }
  function _0x574157(_0x4dadfe, _0x19bc3a) {
    if (self.HemuToyAccess && !self.HemuToyAccess.has("follow")) {
      return _0x19bc3a;
    }
    if (_0x37a1e4[_0x4dadfe]) {
      return _0x37a1e4[_0x4dadfe];
    }
    try {
      return _0x2a155f.getItem("hemu." + _0x4dadfe) || _0x19bc3a;
    } catch {
      return _0x19bc3a;
    }
  }
  function _0x278602(_0x3fb6af) {
    try {
      _0x2a155f.setItem("hemu." + _0x3fb6af, _0x37a1e4[_0x3fb6af]);
    } catch {}
  }
  function _0x4e8e23() {
    const _0x19c412 = _0x574157("rider", self.HemuToyAccess ? "snowboard" : "ski");
    const _0x5283d7 = self.HemuToyAccess ? _0x19c412 === "ski" ? "ski" : "snowboard" : _0x19c412 === "snowboard" ? "snowboard" : "ski";
    const _0x2c7064 = _0x574157("character", "male") === "female" ? "female" : "male";
    _0x4c1c22.classList.toggle("snowboard", _0x5283d7 === "snowboard");
    for (const _0x735540 of _0x3369f6.querySelectorAll("button")) {
      const _0x34b460 = String(_0x735540.dataset.rider === _0x5283d7 || _0x735540.dataset.character === _0x2c7064);
      if (_0x735540.getAttribute("aria-pressed") !== _0x34b460) {
        _0x735540.setAttribute("aria-pressed", _0x34b460);
      }
    }
  }
  function _0x181183(_0x5ef029) {
    const _0x16aa56 = _0x5ef029.target.closest("button[data-rider], button[data-character]");
    if (!_0x16aa56 || self.COLD_SMOKE?.minitool && !self.HomeAccess?.requireChoice(_0x16aa56)) {
      return;
    }
    const _0x1976fd = _0x16aa56.dataset.rider ? "rider" : "character";
    if (self.HemuToyAccess) {
      const _0x170ab1 = _0x1976fd === "rider" ? "snowboard" : "male";
      if (_0x16aa56.dataset[_0x1976fd] === _0x574157(_0x1976fd, _0x170ab1) || !self.HemuToyAccess.require("follow")) {
        return;
      }
    }
    _0x37a1e4[_0x1976fd] = _0x16aa56.dataset[_0x1976fd];
    if (_0x597ed3) {
      _0x278602(_0x1976fd);
    }
    _0x4e8e23();
  }
  function _0x3ed379() {
    try {
      _0x5c20ef.classList.toggle("return-visit", _0x2a155f.getItem("hemu.entered") === "1");
    } catch {}
    _0xb4f541.textContent = _0x5882a7.t("远山渐近");
  }
  _0x3d0584();
  const _0x4c3f84 = _0x5882a7.capture(_0x4c1c22);
  const _0x849124 = typeof createChristmasPanel == "function" ? createChristmasPanel(_0x4c1c22, _0x5882a7) : null;
  _0x3ed379();
  _0x4e8e23();
  _0x3369f6.hidden = !1;
  _0x2c20bc.classList.add("on");
  _0x3369f6.addEventListener("click", _0x181183);
  window.addEventListener("resize", _0x3d0584);
  if (self.HemuToyAccess) {
    window.addEventListener("hemu:toy-access", _0x4e8e23);
  }
  if (self.HemuToyStore) {
    window.addEventListener("hemu:toy-progress", _0x4e8e23);
  }
  self.HEMU_EARLY_HOME = () => {
    _0x3369f6.removeEventListener("click", _0x181183);
    window.removeEventListener("resize", _0x3d0584);
    if (self.HemuToyAccess) {
      window.removeEventListener("hemu:toy-access", _0x4e8e23);
    }
    if (self.HemuToyStore) {
      window.removeEventListener("hemu:toy-progress", _0x4e8e23);
    }
    delete self.HEMU_EARLY_HOME;
    return {
      choices: _0x37a1e4,
      originals: _0x4c3f84,
      audioContext: _0x4dc22b,
      christmasPanel: _0x849124
    };
  };
  if (self.GameStore) {
    const _0x3facf3 = () => {
      if (self.HEMU_EARLY_HOME) {
        _0x597ed3 = !0;
        for (const _0x48c478 of Object.keys(_0x37a1e4)) {
          _0x278602(_0x48c478);
        }
        _0x5882a7.lang = _0x5882a7.preferredLanguage();
        _0x5882a7.apply();
        _0x3ed379();
        _0x4e8e23();
      }
    };
    self.GameStore.restore().then(_0x3facf3, _0x3facf3);
  }
})();