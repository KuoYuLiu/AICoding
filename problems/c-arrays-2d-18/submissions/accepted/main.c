#include <stdio.h>

int main(void) {
    int a[9][9], ok = 1;
    for (int i = 0; i < 9; i++)
        for (int j = 0; j < 9; j++) scanf("%d", &a[i][j]);
    for (int k = 0; k < 9 && ok; k++) {
        int row[10] = {0}, col[10] = {0}, box[10] = {0};
        for (int t = 0; t < 9; t++) {
            int br = k / 3 * 3 + t / 3, bc = k % 3 * 3 + t % 3;
            if (row[a[k][t]]++ || col[a[t][k]]++ || box[a[br][bc]]++) ok = 0;
        }
    }
    printf(ok ? "valid\n" : "invalid\n");
    return 0;
}
