#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int opt, score = 0;
    do {
        cin >> opt;
        if (opt == 1) score += 10;
        else if (opt == 2) score = max(0, score - 5);
        else if (opt == 3) cout << score << "\n";
    } while (opt != 0);
    cout << "bye " << score << "\n";
    return 0;
}
