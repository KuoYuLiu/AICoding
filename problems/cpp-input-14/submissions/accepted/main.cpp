#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    string name, best;
    int score, count = 0, sum = 0, top = -1;
    while (cin >> name && name != "END") {
        cin >> score;
        count++;
        sum += score;
        if (score > top) {
            top = score;
            best = name;
        }
    }
    cout << count << "\n" << fixed << setprecision(1) << (double)sum / count << "\n" << best << "\n";
    return 0;
}
