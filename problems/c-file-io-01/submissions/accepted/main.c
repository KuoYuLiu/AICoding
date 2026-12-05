#include <stdio.h>

int main(void) {
    char line[202];
    fgets(line, sizeof line, stdin);
    FILE *fp = fopen("note.txt", "w");
    if (fp == NULL) return 1;
    fputs(line, fp);
    fclose(fp);
    fp = fopen("note.txt", "r");
    if (fp == NULL) return 1;
    while (fgets(line, sizeof line, fp) != NULL) printf("%s", line);
    fclose(fp);
    return 0;
}
