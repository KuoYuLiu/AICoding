#include <stdio.h>
#include <string.h>

int main(void) {
    char line[202], a[51], b[51];
    fgets(line, sizeof line, stdin);
    scanf("%50s %50s", a, b);
    line[strcspn(line, "\n")] = '\0';
    int first = 1;
    for (char *w = strtok(line, " "); w != NULL; w = strtok(NULL, " ")) {
        printf(first ? "%s" : " %s", strcmp(w, a) == 0 ? b : w);
        first = 0;
    }
    printf("\n");
    return 0;
}
