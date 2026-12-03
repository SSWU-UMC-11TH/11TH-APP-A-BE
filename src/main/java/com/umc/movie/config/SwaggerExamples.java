package com.umc.movie.config;

/**
 * Swagger 문서의 응답 예시(JSON)를 모아둔 상수입니다.
 * 애노테이션 값에는 컴파일 시점 상수만 쓸 수 있어서 static final 문자열로 둡니다.
 * 여러 API가 같은 실패 응답(예: AUTH401_2)을 공유하므로 한곳에서 관리합니다.
 */
public final class SwaggerExamples {

    private SwaggerExamples() {
    }

    // ===== 공통 =====
    public static final String AUTH401_2 = """
            { "isSuccess": false, "code": "AUTH401_2", "message": "로그인이 필요한 요청입니다.", "result": null }
            """;

    public static final String COMMON4001 = """
            { "isSuccess": false, "code": "COMMON4001", "message": "별점은 1점 이상이어야 합니다.", "result": null }
            """;

    public static final String MEMBER404_1 = """
            { "isSuccess": false, "code": "MEMBER404_1", "message": "해당 회원을 찾을 수 없습니다.", "result": null }
            """;

    // ===== 평점 =====
    public static final String RATING_CREATED = """
            {
              "isSuccess": true,
              "code": "COMMON201",
              "message": "평점을 등록했습니다.",
              "result": { "ratingId": 1, "movieId": 550, "score": 5, "comment": "인생 영화예요.",
                          "createdAt": "2026-12-04T21:00:00", "updatedAt": "2026-12-04T21:00:00" }
            }
            """;

    public static final String RATING_UPDATED = """
            {
              "isSuccess": true,
              "code": "COMMON200",
              "message": "평점을 수정했습니다.",
              "result": { "ratingId": 1, "movieId": 550, "score": 4, "comment": "다시 보니 4점이에요.",
                          "createdAt": "2026-12-04T21:00:00", "updatedAt": "2026-12-04T22:00:00" }
            }
            """;

    public static final String RATING_DELETED = """
            { "isSuccess": true, "code": "COMMON200", "message": "평점을 삭제했습니다.", "result": null }
            """;

    public static final String RATING_LIST = """
            [
              { "ratingId": 2, "movieId": 680, "score": 4, "comment": "대사가 좋아요.",
                "createdAt": "2026-12-04T21:10:00", "updatedAt": "2026-12-04T21:10:00" },
              { "ratingId": 1, "movieId": 550, "score": 5, "comment": "인생 영화예요.",
                "createdAt": "2026-12-04T21:00:00", "updatedAt": "2026-12-04T21:00:00" }
            ]
            """;

    public static final String RATING409_1 = """
            { "isSuccess": false, "code": "RATING409_1", "message": "이미 이 영화에 평점을 남기셨습니다.", "result": null }
            """;

    public static final String RATING403_1 = """
            { "isSuccess": false, "code": "RATING403_1", "message": "본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.", "result": null }
            """;

    public static final String RATING404_1 = """
            { "isSuccess": false, "code": "RATING404_1", "message": "해당 평점을 찾을 수 없습니다.", "result": null }
            """;

    // ===== 회원 =====
    public static final String MEMBER_INFO = """
            {
              "isSuccess": true,
              "code": "COMMON200",
              "message": "회원 정보를 조회했습니다.",
              "result": { "email": "challenger@umc.com", "nickname": "영화조아", "createdAt": "2026-12-04T20:00:00" }
            }
            """;

    public static final String MEMBER_UPDATED = """
            {
              "isSuccess": true,
              "code": "COMMON200",
              "message": "회원 정보를 수정했습니다.",
              "result": { "email": "challenger@umc.com", "nickname": "영화광", "createdAt": "2026-12-04T20:00:00" }
            }
            """;

    public static final String MEMBER409_1 = """
            { "isSuccess": false, "code": "MEMBER409_1", "message": "이미 사용 중인 닉네임입니다.", "result": null }
            """;

    // ===== 즐겨찾기 =====
    public static final String FAVORITE_LIST = """
            {
              "isSuccess": true,
              "code": "COMMON200",
              "message": "내 즐겨찾기 목록을 조회했습니다.",
              "result": [
                { "favoriteId": 2, "movieId": 680, "createdAt": "2026-12-04T21:10:00" },
                { "favoriteId": 1, "movieId": 550, "createdAt": "2026-12-04T21:00:00" }
              ]
            }
            """;

    public static final String FAVORITE_STATUS = """
            { "isSuccess": true, "code": "COMMON200", "message": "즐겨찾기 여부를 조회했습니다.", "result": { "isFavorite": true } }
            """;

    public static final String FAVORITE_DELETED = """
            { "isSuccess": true, "code": "COMMON200", "message": "즐겨찾기를 해제했습니다.", "result": null }
            """;

    public static final String FAVORITE404_1 = """
            { "isSuccess": false, "code": "FAVORITE404_1", "message": "즐겨찾기한 영화를 찾을 수 없습니다.", "result": null }
            """;
}
