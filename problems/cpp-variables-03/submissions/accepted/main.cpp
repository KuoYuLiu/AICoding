#include <iostream>
using namespace std;

int main() {
    int score = 0, x;
    for (int i = 0; i < 3; i++) {
        cin >> x;
        score += x;
        cout << score << "\n";
    }
    return 0;
}
