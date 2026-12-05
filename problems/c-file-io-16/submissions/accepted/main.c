#include <stdio.h>

struct Rec {
    int id;
    int score;
};

int main(void) {
    int n, q, k;
    scanf("%d", &n);
    FILE *fp = fopen("recs.bin", "wb");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        struct Rec r;
        scanf("%d %d", &r.id, &r.score);
        fwrite(&r, sizeof r, 1, fp);
    }
    fclose(fp);
    fp = fopen("recs.bin", "rb");
    if (fp == NULL) return 1;
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d", &k);
        struct Rec r;
        if (k < 1 || k > n) {
            printf("invalid\n");
            continue;
        }
        fseek(fp, (long)sizeof r * (k - 1), SEEK_SET);
        if (fread(&r, sizeof r, 1, fp) == 1) printf("%d %d\n", r.id, r.score);
    }
    fclose(fp);
    return 0;
}
