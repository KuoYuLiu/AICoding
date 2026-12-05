#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int n;
    char w[51];
    scanf("%d", &n);
    char *s = malloc(1);
    if (s == NULL) return 1;
    s[0] = '\0';
    size_t len = 0;
    for (int i = 0; i < n; i++) {
        scanf("%50s", w);
        size_t add = strlen(w) + (i > 0 ? 1 : 0);
        char *t = realloc(s, len + add + 1);
        if (t == NULL) {
            free(s);
            return 1;
        }
        s = t;
        if (i > 0) s[len++] = ' ';
        strcpy(s + len, w);
        len += strlen(w);
    }
    printf("%s\n%zu\n", s, len);
    free(s);
    return 0;
}
