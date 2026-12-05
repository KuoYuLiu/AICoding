#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int n, solutions = 0;
vector<int> col, first;

bool safe(int row, int c) {
    for (int r = 0; r < row; r++)
        if (col[r] == c || abs(col[r] - c) == row - r) return false;
    return true;
}

void place(int row) {
    if (row == n) {
        if (solutions == 0) first = col;
        solutions++;
        return;
    }
    for (int c = 0; c < n; c++)
        if (safe(row, c)) {
            col[row] = c;
            place(row + 1);
        }
}

int main() {
    cin >> n;
    col.assign(n, 0);
    place(0);
    cout << solutions << "\n";
    if (solutions == 0) cout << "none\n";
    else
        for (int i = 0; i < n; i++) cout << first[i] + 1 << (i + 1 < n ? " " : "\n");
    return 0;
}
