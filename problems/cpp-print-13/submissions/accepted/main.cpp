#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    cout << "Name      Avg  Grade\n" << fixed << setprecision(1);
    for (int i = 0; i < n; i++) {
        string name;
        int a, b, c;
        cin >> name >> a >> b >> c;
        double avg = (a + b + c) / 3.0;
        char g = avg >= 90 ? 'A' : avg >= 80 ? 'B' : avg >= 70 ? 'C' : 'F';
        cout << left << setw(10) << name << right << setw(5) << avg << " " << g << "\n";
    }
    return 0;
}
