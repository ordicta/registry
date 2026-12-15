#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 hash22_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

float hash21_0(float2 p_1)
{
    float _S2 = p_1.x;
    float3 q_2 = fract(float3(_S2, p_1.y, _S2) * float3(0.1031000018119812f) );
    float3 q_3 = q_2 + float3(dot(q_2, q_2.yzx + float3(33.330001831054688f) )) ;
    return fract((q_3.x + q_3.y) * q_3.z);
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(float3(6.2831854820251465f)  * (c_0 * float3(t_0)  + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S3 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S3, _S3, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float3 behindGlass_0(float2 p_2, float t_2)
{
    float3 _S4 = mix(float3(0.079999998211860657f, 0.10000000149011612f, 0.20000000298023224f), float3(0.15000000596046448f, 0.20000000298023224f, 0.34999999403953552f), float3((p_2.y + 0.5f)) );
    int i_0 = int(0);
    float3 col_0 = _S4;
    for(;;)
    {
        if(i_0 < int(9))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float d_1 = length((p_2 - float2(-1.6000000238418579f + modf1_0(fi_0 * 0.40999999642372131f, 3.2000000476837158f), -0.60000002384185791f + 0.89999997615814209f * hash21_0(float2(fi_0, 2.0f)) + 0.05000000074505806f * sin(t_2 + fi_0))) * float2(1.0f, 1.2999999523162842f));
        float3 col_1 = col_0 + rainbow_0(fi_0 * 0.10999999940395355f + 0.55000001192092896f) * float3(0.019999999552965164f)  / float3((d_1 * d_1 + 0.0099999997764825821f)) ;
        i_0 = i_0 + int(1);
        col_0 = col_1;
    }
    return col_0 + float3((step(0.69999998807907104f, hash21_0(floor(p_2 * float2(3.0f) ))) * 0.079999998211860657f)) ;
}

float3 tonemap_0(float3 c_1)
{
    float3 _S5 = max(c_1, float3(0.0f) );
    return _S5 / (float3(1.0f)  + _S5);
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float mask_0;
    int x_1;
    bool _S6;
    float2 p_3 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float2 _S7 = float2(5.0f) ;
    float2 uv_0 = p_3 * _S7;
    float2 _S8 = float2(0.0f, 0.0f);
    float2 _S9 = floor(uv_0);
    float2 _S10 = fract(uv_0);
    float mask_1 = 0.0f;
    float2 drop_0 = _S8;
    int y_1 = int(-1);
    for(;;)
    {
        if(y_1 <= int(1))
        {
        }
        else
        {
            break;
        }
        mask_0 = mask_1;
        float2 drop_1 = drop_0;
        x_1 = int(-1);
        for(;;)
        {
            if(x_1 <= int(1))
            {
            }
            else
            {
                break;
            }
            float2 g_0 = float2(float(x_1), float(y_1));
            float2 _S11 = _S9 + g_0;
            float present_0 = step(0.44999998807907104f, hash21_0(_S11 + _S7));
            float r_0 = 0.2199999988079071f + 0.15999999642372131f * hash21_0(_S11 + float2(9.0f) );
            float2 dv_0 = _S10 - (g_0 + hash22_0(_S11));
            if((length(dv_0 * float2(1.0f, 0.89999997615814209f))) < r_0)
            {
                _S6 = present_0 > 0.5f;
            }
            else
            {
                _S6 = false;
            }
            if(_S6)
            {
                float2 _S12 = dv_0 / float2(r_0) ;
                mask_0 = 1.0f;
                drop_1 = _S12;
            }
            x_1 = x_1 + int(1);
        }
        int _S13 = y_1 + int(1);
        mask_1 = mask_0;
        drop_0 = drop_1;
        y_1 = _S13;
    }
    x_1 = int(0);
    for(;;)
    {
        if(x_1 < int(4))
        {
        }
        else
        {
            break;
        }
        float fi_1 = float(x_1);
        float sx_0 = -1.5f + fi_1 * 0.89999997615814209f + 0.20000000298023224f * hash21_0(float2(fi_1, 4.0f));
        float sy_0 = 1.2000000476837158f - modf1_0(time_0 * (0.25f + 0.15000000596046448f * fi_1) + fi_1 * 0.69999998807907104f, 2.4000000953674316f);
        float2 dv_1 = (p_3 - float2(sx_0 + 0.029999999329447746f * sin(sy_0 * 9.0f + fi_1), sy_0)) * float2(1.0f, 0.80000001192092896f);
        if((length(dv_1)) < 0.070000000298023224f)
        {
            float2 _S14 = dv_1 / float2(0.070000000298023224f) ;
            mask_0 = 1.0f;
            drop_0 = _S14;
        }
        else
        {
            mask_0 = mask_1;
        }
        float _S15 = p_3.y;
        if((abs(p_3.x - sx_0 - 0.029999999329447746f * sin(_S15 * 9.0f + fi_1))) < 0.012000000104308128f)
        {
            _S6 = _S15 > sy_0;
        }
        else
        {
            _S6 = false;
        }
        bool _S16;
        if(_S6)
        {
            _S16 = (hash21_0(float2(floor(_S15 * 25.0f), fi_1))) > 0.55000001192092896f;
        }
        else
        {
            _S16 = false;
        }
        bool _S17;
        if(_S16)
        {
            _S17 = (length(p_3 - float2(sx_0, sy_0))) < 0.60000002384185791f;
        }
        else
        {
            _S17 = false;
        }
        if(_S17)
        {
            mask_1 = max(mask_0, 0.60000002384185791f);
        }
        else
        {
            mask_1 = mask_0;
        }
        x_1 = x_1 + int(1);
    }
    float3 col_2;
    if(mask_1 > 0.89999997615814209f)
    {
        col_2 = behindGlass_0(p_3 + - drop_0 * float2(0.34999999403953552f)  - drop_0 * float2(0.10000000149011612f) , time_0) * float3(1.1000000238418579f)  * float3((1.0f - smoothstep(0.75f, 1.0f, length(drop_0)) * 0.34999999403953552f))  + float3((smoothstep(0.5f, 0.0f, length(drop_0 - float2(-0.30000001192092896f, 0.34999999403953552f))) * 0.25f)) ;
    }
    else
    {
        if(mask_1 > 0.5f)
        {
            col_2 = behindGlass_0(p_3 - float2(0.0f, 0.029999999329447746f), time_0) * float3(1.0499999523162842f) ;
        }
        else
        {
            float3 _S18 = float3(0.0f, 0.0f, 0.0f);
            x_1 = int(0);
            col_2 = _S18;
            for(;;)
            {
                if(x_1 < int(6))
                {
                }
                else
                {
                    break;
                }
                float a_1 = float(x_1) * 6.2831854820251465f / 6.0f;
                float3 sum_0 = col_2 + behindGlass_0(p_3 + float2(cos(a_1), sin(a_1)) * float2(0.02500000037252903f) , time_0);
                x_1 = x_1 + int(1);
                col_2 = sum_0;
            }
            col_2 = col_2 / float3(6.0f)  * float3(0.85000002384185791f) ;
        }
    }
    return float4(gammaOut_0(tonemap_0(col_2)), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S19 = pos_0.x;
    float _S20;
    if((u_1->flipY_0) > 0.5f)
    {
        _S20 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S20 = pos_0.y;
    }
    pixelOutput_0 _S21 = { shade_0(float2(_S19, _S20), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S21;
}

