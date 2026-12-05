#include <stdio.h>

void writeList(const char *name, int n) {
    FILE *fp = fopen(name, "w");
    if (fp == NULL) return;
    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        fprintf(fp, "%d\n", x);
    }
    fclose(fp);
}

int main(void) {
    int n, m;
    scanf("%d", &n);
    writeList("a.txt", n);
    scanf("%d", &m);
    writeList("b.txt", m);
    FILE *fa = fopen("a.txt", "r"), *fb = fopen("b.txt", "r"), *fc = fopen("c.txt", "w");
    if (fa == NULL || fb == NULL || fc == NULL) return 1;
    int x, y;
    int hx = fscanf(fa, "%d", &x) == 1, hy = fscanf(fb, "%d", &y) == 1;
    while (hx || hy) {
        if (hx && (!hy || x <= y)) {
            fprintf(fc, "%d\n", x);
            hx = fscanf(fa, "%d", &x) == 1;
        } else {
            fprintf(fc, "%d\n", y);
            hy = fscanf(fb, "%d", &y) == 1;
        }
    }
    fclose(fa);
    fclose(fb);
    fclose(fc);
    fc = fopen("c.txt", "r");
    if (fc == NULL) return 1;
    int first = 1;
    while (fscanf(fc, "%d", &x) == 1) {
        printf(first ? "%d" : " %d", x);
        first = 0;
    }
    printf("\n");
    fclose(fc);
    return 0;
}
