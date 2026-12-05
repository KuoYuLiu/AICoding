#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int r, c;
    cin >> r >> c;
    vector<string> m(r);
    int x = 0, y = 0;
    for (int i = 0; i < r; i++) {
        cin >> m[i];
        for (int j = 0; j < c; j++)
            if (m[i][j] == 'S') {
                x = i;
                y = j;
            }
    }
    string cmd;
    cin >> cmd;
    int steps = 0;
    for (char ch : cmd) {
        int nx = x, ny = y;
        if (ch == 'U') nx--;
        else if (ch == 'D') nx++;
        else if (ch == 'L') ny--;
        else ny++;
        if (nx >= 0 && nx < r && ny >= 0 && ny < c && m[nx][ny] != '#') {
            x = nx;
            y = ny;
            steps++;
        }
    }
    cout << x + 1 << " " << y + 1 << " " << steps << "\n";
    return 0;
}
