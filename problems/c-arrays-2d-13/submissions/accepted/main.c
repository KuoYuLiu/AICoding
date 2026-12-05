#include <stdio.h>

int main(void) {
    int r, c, a[10][10];
    scanf("%d %d", &r, &c);
    int top = 0, bottom = r - 1, left = 0, right = c - 1, v = 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) a[top][j] = v++;
        top++;
        for (int i = top; i <= bottom; i++) a[i][right] = v++;
        right--;
        if (top <= bottom) {
            for (int j = right; j >= left; j--) a[bottom][j] = v++;
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) a[i][left] = v++;
            left++;
        }
    }
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) printf(j == 0 ? "%d" : " %d", a[i][j]);
        printf("\n");
    }
    return 0;
}
