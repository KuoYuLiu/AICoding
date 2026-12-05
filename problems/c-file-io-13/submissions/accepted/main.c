#include <stdio.h>

int main(void) {
    int n, s;
    scanf("%d", &n);
    remove("best.txt");
    for (int i = 0; i < n; i++) {
        scanf("%d", &s);
        int best = 0;
        FILE *fp = fopen("best.txt", "r");
        if (fp != NULL) {
            if (fscanf(fp, "%d", &best) != 1) best = 0;
            fclose(fp);
        }
        if (s > best) {
            fp = fopen("best.txt", "w");
            if (fp == NULL) return 1;
            fprintf(fp, "%d\n", s);
            fclose(fp);
            printf("new record %d\n", s);
        } else {
            printf("keep %d\n", best);
        }
    }
    return 0;
}
