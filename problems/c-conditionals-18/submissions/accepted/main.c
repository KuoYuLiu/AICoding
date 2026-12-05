#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int count[4] = {0, 0, 0, 0};
    const char *names[4] = {"diamond", "gold", "silver", "normal"};
    for (int i = 0; i < n; i++) {
        int spend, years, level;
        scanf("%d %d", &spend, &years);
        if (spend >= 100000 && years >= 3) level = 0;
        else if (spend >= 50000 || (spend >= 30000 && years >= 5)) level = 1;
        else if (spend >= 10000) level = 2;
        else level = 3;
        count[level]++;
        printf("%s\n", names[level]);
    }
    printf("%d %d %d %d\n", count[0], count[1], count[2], count[3]);
    return 0;
}
