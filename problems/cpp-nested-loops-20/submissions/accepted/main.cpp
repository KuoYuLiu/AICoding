#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int r, c, g[20][20], best = 0;
    cin >> r >> c;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) cin >> g[i][j];
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            for (int k = 1; i + k <= r && j + k <= c; k++) {
                bool ok = true;
                for (int x = i; x < i + k && ok; x++)
                    for (int y = j; y < j + k; y++)
                        if (g[x][y] == 0) {
                            ok = false;
                            break;
                        }
                if (!ok) break;
                best = max(best, k);
            }
    cout << best << "\n";
    return 0;
}
