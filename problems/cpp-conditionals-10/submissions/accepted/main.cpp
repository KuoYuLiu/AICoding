#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    if (a == b) cout << "draw\n";
    else if ((a == "rock" && b == "scissors") || (a == "scissors" && b == "paper") || (a == "paper" && b == "rock")) cout << "player1\n";
    else cout << "player2\n";
    return 0;
}
