#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

void checkAge(int age) {
    if (age < 0 || age > 150) throw invalid_argument("invalid age: " + to_string(age));
}

int main() {
    int q, age;
    cin >> q;
    while (q--) {
        cin >> age;
        try {
            checkAge(age);
            cout << "ok " << age << "\n";
        } catch (const invalid_argument &e) {
            cout << e.what() << "\n";
        }
    }
    return 0;
}
