#include <stdio.h>
#include <ctype.h>

int main(void) {
    char line[202];
    fgets(line, sizeof line, stdin);
    FILE *fp = fopen("src.txt", "w");
    if (fp == NULL) return 1;
    fputs(line, fp);
    fclose(fp);
    FILE *in = fopen("src.txt", "r"), *out = fopen("dst.txt", "w");
    if (in == NULL || out == NULL) return 1;
    int c, count = 0;
    while ((c = fgetc(in)) != EOF) {
        fputc(toupper(c), out);
        count++;
    }
    fclose(in);
    fclose(out);
    fp = fopen("dst.txt", "r");
    if (fp == NULL) return 1;
    while ((c = fgetc(fp)) != EOF) putchar(c);
    fclose(fp);
    printf("%d\n", count);
    return 0;
}
