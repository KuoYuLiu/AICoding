#include <stdio.h>
#include <string.h>

int main(void) {
    int n;
    char buf[50][31];
    char *names[50];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%30s", buf[i]);
        names[i] = buf[i];
    }
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (strcmp(names[i], names[j]) > 0) {
                char *t = names[i];
                names[i] = names[j];
                names[j] = t;
            }
    for (int i = 0; i < n; i++) printf("%s\n", names[i]);
    return 0;
}
