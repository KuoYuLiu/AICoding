#include <stdio.h>
#include <string.h>

int scores[100], count = 0;

void add(int x) {
    scores[count++] = x;
}

void removeAt(int i) {
    if (i < 1 || i > count) {
        printf("invalid\n");
        return;
    }
    for (int k = i - 1; k + 1 < count; k++) scores[k] = scores[k + 1];
    count--;
}

void printAll(void) {
    if (count == 0) printf("empty");
    for (int i = 0; i < count; i++) printf(i == 0 ? "%d" : " %d", scores[i]);
    printf("\n");
}

void stats(void) {
    if (count == 0) {
        printf("empty\n");
        return;
    }
    int hi = scores[0], lo = scores[0], sum = 0;
    for (int i = 0; i < count; i++) {
        if (scores[i] > hi) hi = scores[i];
        if (scores[i] < lo) lo = scores[i];
        sum += scores[i];
    }
    printf("%d %d %.2f\n", hi, lo, (double)sum / count);
}

int main(void) {
    int q, x;
    char cmd[8];
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%7s", cmd);
        if (strcmp(cmd, "add") == 0) {
            scanf("%d", &x);
            add(x);
        } else if (strcmp(cmd, "del") == 0) {
            scanf("%d", &x);
            removeAt(x);
        } else if (strcmp(cmd, "list") == 0) {
            printAll();
        } else {
            stats();
        }
    }
    return 0;
}
