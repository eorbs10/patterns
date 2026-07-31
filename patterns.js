// patterns.js
const PatternManager = {
  triggerRandomPattern: function(canvas, mouse, addWarningFunc) {
    // 총 9개의 패턴 중 하나를 무작위로 선택
    const pattern = Math.floor(Math.random() * 9) + 1;
    const warnTime = 800; // 0.8초 경고 

    switch (pattern) {
      case 1: // 1. 사방에서 나를 향해
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI / 4) * i;
          const sx = canvas.width / 2 + Math.cos(angle) * 600;
          const sy = canvas.height / 2 + Math.sin(angle) * 600;
          addWarningFunc(sx, sy, mouse.x, mouse.y, warnTime, true);
        }
        break;

      case 2: // 2. 한 모서리에서 부채꼴 발사
        const corners = [[-50,-50], [canvas.width+50,-50], [-50,canvas.height+50], [canvas.width+50,canvas.height+50]];
        const corner = corners[Math.floor(Math.random() * 4)];
        let baseAngle = Math.atan2(canvas.height / 2 - corner[1], canvas.width / 2 - corner[0]);
        for (let i = 0; i < 7; i++) {
          const angleOffset = (i - 3) * 0.2; 
          const finalAngle = baseAngle + angleOffset;
          addWarningFunc(corner[0], corner[1], corner[0] + Math.cos(finalAngle)*100, corner[1] + Math.sin(finalAngle)*100, warnTime + (i * 150), false);
        }
        break;

      case 3: // 3. 세로 체크무늬
        const isTopToBottom = Math.random() > 0.5;
        for (let x = 30; x < canvas.width; x += 60) {
          const sy = isTopToBottom ? -50 : canvas.height + 50;
          const ty = isTopToBottom ? canvas.height : 0;
          addWarningFunc(x, sy, x, ty, warnTime, false);
        }
        break;

      case 4: // 4. 가로 체크무늬
        const isLeftToRight = Math.random() > 0.5;
        for (let y = 30; y < canvas.height; y += 60) {
          const sx = isLeftToRight ? -50 : canvas.width + 50;
          const tx = isLeftToRight ? canvas.width : 0;
          addWarningFunc(sx, y, tx, y, warnTime, false);
        }
        break;

      case 5: // 5. 4모서리 저격
        const c = [[-50,-50], [canvas.width+50,-50], [-50,canvas.height+50], [canvas.width+50,canvas.height+50]];
        c.forEach(pt => {
          addWarningFunc(pt[0], pt[1], mouse.x, mouse.y, warnTime, true);
        });
        break;

      case 6: // 6. 예측 사격 (Prediction Sniper)
        // 마우스의 현재 이동 속도(vx, vy)를 기반으로 30프레임 뒤의 미래 위치 계산
        const futureX = mouse.x + (mouse.vx * 30);
        const futureY = mouse.y + (mouse.vy * 30);
        const snipers = [[-50,-50], [canvas.width+50,-50], [-50,canvas.height+50], [canvas.width+50,canvas.height+50]];
        snipers.forEach(pt => {
          addWarningFunc(pt[0], pt[1], futureX, futureY, warnTime, true);
        });
        break;

      case 7: // 7. 구멍 난 감옥 (Broken Cage)
        const skipIndex = Math.floor(Math.random() * 12); // 12발 중 하나를 뺌
        for (let i = 0; i < 12; i++) {
          if (i === skipIndex) continue; // 이 위치는 구멍!
          const angle = (Math.PI * 2 / 12) * i;
          const sx = canvas.width / 2 + Math.cos(angle) * 700;
          const sy = canvas.height / 2 + Math.sin(angle) * 700;
          addWarningFunc(sx, sy, mouse.x, mouse.y, warnTime, true);
        }
        break;

      case 8: // 8. 대각선 교차 휩쓸기 (X-Sweep)
        for (let i = 0; i < 11; i++) {
          // 좌측 상단 -> 우측 하단 휩쓸기
          const angleL = (Math.PI / 2) * (i / 10); // 0 ~ 90도
          addWarningFunc(-50, -50, -50 + Math.cos(angleL)*100, -50 + Math.sin(angleL)*100, warnTime + (i * 80), false);
          
          // 우측 상단 -> 좌측 하단 휩쓸기
          const angleR = Math.PI - (Math.PI / 2) * (i / 10); // 180 ~ 90도
          addWarningFunc(canvas.width+50, -50, canvas.width+50 + Math.cos(angleR)*100, -50 + Math.sin(angleR)*100, warnTime + (i * 80), false);
        }
        break;

      case 9: // 9. 무작위 메테오 샤워 (Meteor Shower)
        for (let i = 0; i < 15; i++) {
          const sx = Math.random() * canvas.width;
          const sy = -50;
          // 아래쪽으로 무작위 각도로 퍼지며 쏟아짐
          const tx = sx + (Math.random() * 400 - 200); 
          const ty = canvas.height + 50;
          // 시간차를 두고 무작위로 발사
          addWarningFunc(sx, sy, tx, ty, warnTime + Math.random() * 800, false);
        }
        break;
    }
  }
};