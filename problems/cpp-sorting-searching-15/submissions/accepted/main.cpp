#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> name(n);
    vector<int> score(n);
    for (int i = 0; i < n; i++) cin >> name[i] >> score[i];
    for (int i = 1; i < n; i++) {
        string nm = name[i];
        int sc = score[i], j = i - 1;
        while (j >= 0 && score[j] < sc) {
            name[j + 1] = name[j];
            score[j + 1] = score[j];
            j--;
        }
        name[j + 1] = nm;
        score[j + 1] = sc;
    }
    for (int i = 0; i < n; i++) cout << name[i] << " " << score[i] << "\n";
    return 0;
}
