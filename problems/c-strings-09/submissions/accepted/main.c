#include <stdio.h>
#include <string.h>

int main(void) {
    char line[202];
    int words = 0, cur = 0, best = 0;
    fgets(line, sizeof line, stdin);
    for (int i = 0;; i++) {
        char c = line[i];
        if (c == ' ' || c == '\n' || c == '\0') {
            if (cur > 0) {
                words++;
                if (cur > best) best = cur;
            }
            cur = 0;
            if (c != ' ') break;
        } else {
            cur++;
        }
    }
    printf("%d %d\n", words, best);
    return 0;
}
