#include <stdio.h>

int main(void) {
    char w[128];
    scanf("%127s", w);
    for (int i = 0; w[i]; i++) {
        if (w[i] >= 'a' && w[i] <= 'z') w[i] = w[i] - 'a' + 'A';
        else if (w[i] >= 'A' && w[i] <= 'Z') w[i] = w[i] - 'A' + 'a';
    }
    printf("%s\n", w);
    return 0;
}
