struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash22_0( p_0 : vec2<f32>) -> vec2<f32>
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

fn hash21_0( p_1 : vec2<f32>) -> f32
{
    var _S2 : f32 = p_1.x;
    var q_2 : vec3<f32> = fract(vec3<f32>(_S2, p_1.y, _S2) * vec3<f32>(0.1031000018119812f));
    var q_3 : vec3<f32> = q_2 + vec3<f32>(dot(q_2, q_2.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_3.x + q_3.y) * q_3.z);
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn palette_0( t_0 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_0 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S3 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S3, _S3, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn behindGlass_0( p_2 : vec2<f32>,  t_2 : f32) -> vec3<f32>
{
    var _S4 : vec3<f32> = mix(vec3<f32>(0.079999998211860657f, 0.10000000149011612f, 0.20000000298023224f), vec3<f32>(0.15000000596046448f, 0.20000000298023224f, 0.34999999403953552f), vec3<f32>((p_2.y + 0.5f)));
    var i_0 : i32 = i32(0);
    var col_0 : vec3<f32> = _S4;
    loop
    {
        if((i_0 < i32(9)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var d_1 : f32 = length((p_2 - vec2<f32>(-1.6000000238418579f + modf1_0(fi_0 * 0.40999999642372131f, 3.2000000476837158f), -0.60000002384185791f + 0.89999997615814209f * hash21_0(vec2<f32>(fi_0, 2.0f)) + 0.05000000074505806f * sin(t_2 + fi_0))) * vec2<f32>(1.0f, 1.2999999523162842f));
        var col_1 : vec3<f32> = col_0 + rainbow_0(fi_0 * 0.10999999940395355f + 0.55000001192092896f) * vec3<f32>(0.019999999552965164f) / vec3<f32>((d_1 * d_1 + 0.0099999997764825821f));
        i_0 = i_0 + i32(1);
        col_0 = col_1;
    }
    return col_0 + vec3<f32>((step(0.69999998807907104f, hash21_0(floor(p_2 * vec2<f32>(3.0f)))) * 0.079999998211860657f));
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S5 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S5 / (vec3<f32>(1.0f) + _S5);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var mask_0 : f32;
    var x_1 : i32;
    var _S6 : bool;
    var p_3 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var _S7 : vec2<f32> = vec2<f32>(5.0f);
    var uv_0 : vec2<f32> = p_3 * _S7;
    const _S8 : vec2<f32> = vec2<f32>(0.0f, 0.0f);
    var _S9 : vec2<f32> = floor(uv_0);
    var _S10 : vec2<f32> = fract(uv_0);
    var mask_1 : f32 = 0.0f;
    var drop_0 : vec2<f32> = _S8;
    var y_1 : i32 = i32(-1);
    loop
    {
        if((y_1 <= i32(1)))
        {
        }
        else
        {
            break;
        }
        mask_0 = mask_1;
        var drop_1 : vec2<f32> = drop_0;
        x_1 = i32(-1);
        loop
        {
            if((x_1 <= i32(1)))
            {
            }
            else
            {
                break;
            }
            var g_0 : vec2<f32> = vec2<f32>(f32(x_1), f32(y_1));
            var _S11 : vec2<f32> = _S9 + g_0;
            var present_0 : f32 = step(0.44999998807907104f, hash21_0(_S11 + _S7));
            var r_0 : f32 = 0.2199999988079071f + 0.15999999642372131f * hash21_0(_S11 + vec2<f32>(9.0f));
            var dv_0 : vec2<f32> = _S10 - (g_0 + hash22_0(_S11));
            if(((length(dv_0 * vec2<f32>(1.0f, 0.89999997615814209f))) < r_0))
            {
                _S6 = (present_0 > 0.5f);
            }
            else
            {
                _S6 = false;
            }
            if(_S6)
            {
                var _S12 : vec2<f32> = dv_0 / vec2<f32>(r_0);
                mask_0 = 1.0f;
                drop_1 = _S12;
            }
            x_1 = x_1 + i32(1);
        }
        var _S13 : i32 = y_1 + i32(1);
        mask_1 = mask_0;
        drop_0 = drop_1;
        y_1 = _S13;
    }
    x_1 = i32(0);
    loop
    {
        if((x_1 < i32(4)))
        {
        }
        else
        {
            break;
        }
        var fi_1 : f32 = f32(x_1);
        var sx_0 : f32 = -1.5f + fi_1 * 0.89999997615814209f + 0.20000000298023224f * hash21_0(vec2<f32>(fi_1, 4.0f));
        var sy_0 : f32 = 1.2000000476837158f - modf1_0(time_1 * (0.25f + 0.15000000596046448f * fi_1) + fi_1 * 0.69999998807907104f, 2.4000000953674316f);
        var dv_1 : vec2<f32> = (p_3 - vec2<f32>(sx_0 + 0.029999999329447746f * sin(sy_0 * 9.0f + fi_1), sy_0)) * vec2<f32>(1.0f, 0.80000001192092896f);
        if(((length(dv_1)) < 0.070000000298023224f))
        {
            var _S14 : vec2<f32> = dv_1 / vec2<f32>(0.070000000298023224f);
            mask_0 = 1.0f;
            drop_0 = _S14;
        }
        else
        {
            mask_0 = mask_1;
        }
        var _S15 : f32 = p_3.y;
        if(((abs(p_3.x - sx_0 - 0.029999999329447746f * sin(_S15 * 9.0f + fi_1))) < 0.012000000104308128f))
        {
            _S6 = (_S15 > sy_0);
        }
        else
        {
            _S6 = false;
        }
        var _S16 : bool;
        if(_S6)
        {
            _S16 = ((hash21_0(vec2<f32>(floor(_S15 * 25.0f), fi_1))) > 0.55000001192092896f);
        }
        else
        {
            _S16 = false;
        }
        var _S17 : bool;
        if(_S16)
        {
            _S17 = ((length(p_3 - vec2<f32>(sx_0, sy_0))) < 0.60000002384185791f);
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
        x_1 = x_1 + i32(1);
    }
    var col_2 : vec3<f32>;
    if((mask_1 > 0.89999997615814209f))
    {
        col_2 = behindGlass_0(p_3 + - drop_0 * vec2<f32>(0.34999999403953552f) - drop_0 * vec2<f32>(0.10000000149011612f), time_1) * vec3<f32>(1.1000000238418579f) * vec3<f32>((1.0f - smoothstep(0.75f, 1.0f, length(drop_0)) * 0.34999999403953552f)) + vec3<f32>((smoothstep(0.5f, 0.0f, length(drop_0 - vec2<f32>(-0.30000001192092896f, 0.34999999403953552f))) * 0.25f));
    }
    else
    {
        if((mask_1 > 0.5f))
        {
            col_2 = behindGlass_0(p_3 - vec2<f32>(0.0f, 0.029999999329447746f), time_1) * vec3<f32>(1.0499999523162842f);
        }
        else
        {
            const _S18 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
            x_1 = i32(0);
            col_2 = _S18;
            loop
            {
                if((x_1 < i32(6)))
                {
                }
                else
                {
                    break;
                }
                var a_1 : f32 = f32(x_1) * 6.2831854820251465f / 6.0f;
                var sum_0 : vec3<f32> = col_2 + behindGlass_0(p_3 + vec2<f32>(cos(a_1), sin(a_1)) * vec2<f32>(0.02500000037252903f), time_1);
                x_1 = x_1 + i32(1);
                col_2 = sum_0;
            }
            col_2 = col_2 / vec3<f32>(6.0f) * vec3<f32>(0.85000002384185791f);
        }
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_2)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S19 : f32 = pos_0.x;
    var _S20 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S20 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S20 = pos_0.y;
    }
    var _S21 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S19, _S20), u_0.resolution_0, u_0.time_0) );
    return _S21;
}

