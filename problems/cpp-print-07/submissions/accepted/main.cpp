#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    for (int i = 0; i < 3; i++) {
        string name;
        int score;
        cin >> name >> score;
        cout << left << setw(10) << name << right << setw(5) << score << "\n";
    }
    return 0;
}
