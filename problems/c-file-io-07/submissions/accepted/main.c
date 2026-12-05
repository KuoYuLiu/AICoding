#include <stdio.h>

int main(void) {
    int n;
    char line[128];
    scanf("%d ", &n);
    FILE *fp = fopen("text.txt", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        fgets(line, sizeof line, stdin);
        fputs(line, fp);
    }
    fclose(fp);
    fp = fopen("text.txt", "r");
    if (fp == NULL) return 1;
    int lines = 0, words = 0, chars = 0;
    while (fgets(line, sizeof line, fp) != NULL) {
        lines++;
        int in = 0;
        for (int i = 0; line[i] != '\0' && line[i] != '\n'; i++) {
            chars++;
            if (line[i] != ' ' && !in) words++;
            in = line[i] != ' ';
        }
    }
    fclose(fp);
    printf("%d %d %d\n", lines, words, chars);
    return 0;
}
