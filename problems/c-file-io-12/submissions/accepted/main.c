#include <stdio.h>

int main(void) {
    int n;
    char line[128];
    scanf("%d", &n);
    getchar();
    FILE *fp = fopen("diary.txt", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        if (fgets(line, sizeof line, stdin) == NULL) break;
        fputs(line, fp);
    }
    fclose(fp);
    FILE *in = fopen("diary.txt", "r"), *out = fopen("numbered.txt", "w");
    if (in == NULL || out == NULL) return 1;
    int no = 0;
    while (fgets(line, sizeof line, in) != NULL) {
        if (line[0] == '\n') fputs(line, out);
        else fprintf(out, "%03d: %s", ++no, line);
    }
    fclose(in);
    fclose(out);
    out = fopen("numbered.txt", "r");
    if (out == NULL) return 1;
    while (fgets(line, sizeof line, out) != NULL) printf("%s", line);
    fclose(out);
    return 0;
}
