#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    string b[3];
    for (auto &row : b) cin >> row;
    int x = 0, o = 0;
    for (auto &row : b)
        for (char ch : row) {
            if (ch == 'X') x++;
            if (ch == 'O') o++;
        }
    auto win = [&](char p) {
        for (int i = 0; i < 3; i++) {
            if (b[i][0] == p && b[i][1] == p && b[i][2] == p) return true;
            if (b[0][i] == p && b[1][i] == p && b[2][i] == p) return true;
        }
        return (b[0][0] == p && b[1][1] == p && b[2][2] == p) || (b[0][2] == p && b[1][1] == p && b[2][0] == p);
    };
    bool wx = win('X'), wo = win('O');
    if ((x != o && x != o + 1) || (wx && wo) || (wx && x != o + 1) || (wo && x != o)) cout << "invalid\n";
    else if (wx) cout << "X wins\n";
    else if (wo) cout << "O wins\n";
    else if (x + o == 9) cout << "draw\n";
    else cout << "ongoing\n";
    return 0;
}
