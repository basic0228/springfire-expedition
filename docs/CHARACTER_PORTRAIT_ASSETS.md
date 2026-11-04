# 대화 캐릭터 초상 자산

2026-11-04 · 내장 image_gen 도구 사용 · 외부 API/CLI 사용 없음

재콩·나루 장인·나루 주민의 전용 그림이 없어 이번에 추가했다. 기획에 구체 외형이 정해져 있지 않은 인물의 시각적 해석이며, 역할과 기존 동화풍을 바탕으로 했다. 재콩은 호롱을 든 회색 생쥐 노인, 나루 장인은 망치·밧줄을 든 비버 목수, 나루 주민은 보따리를 든 토끼 여행자로 구별한다. 이야기의 종족 설정이나 새 과거사는 추가하지 않았다.

| 인물 | 보존 원본 PNG | 웹용512×512 WebP |
|---|---|---|
| 재콩 | [원본](../src/assets/springfire/portraits/springfire-jaekong-portrait-v1.png) | [웹 초상](../src/assets/springfire/optimized/springfire-jaekong-portrait-v1.webp) |
| 나루 장인 | [원본](../src/assets/springfire/portraits/springfire-craftsman-portrait-v1.png) | [웹 초상](../src/assets/springfire/optimized/springfire-craftsman-portrait-v1.webp) |
| 나루 주민 | [원본](../src/assets/springfire/portraits/springfire-villager-portrait-v1.png) | [웹 초상](../src/assets/springfire/optimized/springfire-villager-portrait-v1.webp) |

원본은1254×1254의 투명 PNG다. 원본을 보존하고 Canvas로512×512 WebP를 인코딩했다(quality0.94). 웹 파일은 각각71,886/75,932/55,110bytes다. 투명 픽셀과 알파>32의 가시 영역이 그림 안에 들어오는지 확인했으며 결과·해시는 `.release/speaker-portraits-2026-11-04/assets.json`에 기록했다. 생성 도구의 원래 저장본은 유지하고 프로젝트 안에 복사했다.

연락병은 기존 props의 곰 전령 셀4, 돌장군은 기존 packed atlas의 셀14, 청동거북은 river-props의 셀2, 파수꾼과 묵운은 기존 단독 그림을 사용한다. 세 장수는 기존 packed atlas의 셀0/4/8을 사용한다. 원정대와 여울·솔깃은 해당 장수 그림을 함께 배치한다.

## 사용한 프롬프트

### 재콩

```text
Create ONE production-ready game dialogue portrait, isolated on a truly transparent background. Use case: illustration-story, warm hand-painted Korean fantasy storybook game 'Springfire Expedition', matching the cute painted tiger, otter and sparrow warriors shown earlier: soft gouache brush texture, rich earthy greens and warm bronze/gold, delicate ink edges, no modern objects, no text or UI. Subject: Jae-kong, the gentle elderly lantern keeper who sheltered the last ember and guides three young animal adventurers. New visual interpretation: one small ash-gray field mouse elder, kind expressive eyes, soft cream whiskers, round ears, modest moss-green and beige cloth robe, holding a small antique warm golden lantern with both paws. Thoughtful calm welcoming face, wise but friendly, no armor or weapons. Full small character portrait with the head, both ears, all paws, robe hem and lantern completely visible, three-quarter view facing slightly toward the viewer. Center the entire silhouette in a square, with generous 12 percent transparent padding on all sides. Large readable face, compact pose and a beautiful simple silhouette that reads well inside a 92px square. A single character, no ground slab, no landscape, no decorative border, no glow extending outside the padding, no lettering, no watermark. The image must have genuine alpha transparency.
```

### 나루 장인

```text
Create ONE production-ready game dialogue portrait on a genuinely transparent background. Use case: illustration-story. Warm Korean fantasy storybook animal-adventure game, matching cute gouache-painted tiger, otter and sparrow warriors: warm bronze and earthy greens, detailed soft brushwork, delicate ink edges and readable round proportions, no modern objects. Subject: the riverside boat craftsman of the lotus ferry, a kind adult anthropomorphic beaver carpenter, distinguishable from the young otter shield warrior. Warm chestnut fur, short rounded ears, cream muzzle and gentle dark eyes, broad flat beaver tail peeking behind, sage-green work vest over a simple cream tunic, worn brown canvas work apron. Calm helpful smile, holding one small wooden carpenter's mallet and a coiled natural rope at his belt to identify the boat-building role. Full compact character, all head, ears, paws, mallet, feet and tail visible. Three-quarter view toward the viewer, large readable face, centered in a square with at least 12 percent genuinely transparent padding on every side. Sized to read at 92px square. No boat or scenery behind, no ground slab, no second character, no text, no UI, no frame, no watermark. No armor or weapons. Preserve true alpha transparency.
```

### 나루 주민

```text
Create ONE production-ready game dialogue portrait, genuine transparent alpha background, square image. Use case illustration-story, for the warm Korean fantasy animal adventure 'Springfire Expedition'. Match the previous lantern-keeper mouse elder and boat-craftsman beaver portraits: hand-painted gouache, watercolor paper-like pigment within the subject, softly inked detailed edges, warm earthy greens, amber and cream, cute expressive storybook proportions, not flat vector or glossy 3D. Subject: one ordinary riverside villager who has safely arrived on the ferry, a gentle adult cream-colored rabbit with both long ears visible, large warm dark eyes and a relieved small smile. Simple muted teal and beige traditional cloth travel clothes, soft sash, carrying a modest cloth-wrapped bundle in both paws. A civilian with no armor, no weapon, no named hero costume, no elaborate jewelry. Full compact standing character portrait with ears, entire head, both paws, bundle, clothing hem and feet completely inside the image, centered, at least 10 percent transparent padding on every side. Face and expression must read at 92px square. No additional character, background scenery, boat, ground slab, UI, border, text, logo or watermark. Truly transparent background.
```
