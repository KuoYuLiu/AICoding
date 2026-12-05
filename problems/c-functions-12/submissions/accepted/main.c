#include <stdio.h>

void say(int d) {
    const char *w[] = {"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"};
    printf("%s", w[d]);
}

int main(void) {
    char s[16];
    scanf("%15s", s);
    for (int i = 0; s[i] != '\0'; i++) {
        if (i > 0) printf("-");
        say(s[i] - '0');
    }
    printf("\n");
    return 0;
}
