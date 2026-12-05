#include <stdio.h>
#include <string.h>

int main(void) {
    int n;
    char names[20][16];
    int values[20];
    scanf("%d", &n);
    int width = 0;
    for (int i = 0; i < n; i++) {
        scanf("%15s %d", names[i], &values[i]);
        int len = (int) strlen(names[i]);
        if (len > width) width = len;
    }
    for (int i = 0; i < n; i++) {
        printf("%-*s | ", width, names[i]);
        int bars = values[i] > 30 ? 30 : values[i];
        for (int k = 0; k < bars; k++) printf("#");
        printf(" %d\n", values[i]);
    }
    return 0;
}
